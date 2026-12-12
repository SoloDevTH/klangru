import type { Metadata } from "next";
import { SubjectView } from "@/components/SubjectView";
import { getIndex } from "@/lib/content";

export const dynamicParams = false;
export const generateStaticParams = () => getIndex().subjects.map((s) => ({ id: s.id }));

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const s = getIndex().subjects.find((x) => x.id === id)!;
  return { title: s.title.th, description: s.description };
}

export default async function SubjectPage({ params }: Props) {
  const { id } = await params;
  const index = getIndex();
  const subject = index.subjects.find((s) => s.id === id)!;
  const topics = index.topics.filter((t) => t.subject === id);
  // หัวข้อวิชาอื่นที่เป็นพื้นฐานของวิชานี้ (ใช้แสดง "ต่อจาก" และคำนวณสถานะพร้อมเรียน)
  const needed = new Set(topics.flatMap((t) => t.prerequisites));
  const others = index.topics.filter((t) => t.subject !== id && needed.has(t.id));
  return <SubjectView subject={subject} topics={topics} others={others} />;
}
