import { HomeView } from "@/components/HomeView";
import { getIndex } from "@/lib/content";

export default function HomePage() {
  const index = getIndex();
  return (
    <>
      <div className="intro">
        <h1>เรียนตามลำดับความรู้ ไม่ใช่ตามชั้นปี</h1>
        <p className="muted">
          {index.topics.length.toLocaleString("th-TH")} หัวข้อ {index.subjects.length} วิชา เรียงจากพื้นฐานไปหาหัวข้อที่ต้องใช้พื้นฐานนั้น ทำโจทย์ผ่านแล้วหัวข้อถัดไปจะพร้อมเรียน
        </p>
      </div>
      <HomeView subjects={index.subjects} topics={index.topics} />
    </>
  );
}
