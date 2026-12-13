import Link from "next/link";
import type { TopicSummary } from "@klangru/schema";

/** การ์ด "เรียนต่อ" ใช้ทั้งหน้าแรกและหน้ารายวิชา */
export function NextCard({ topic, subjectName, loading, doneText }: { topic?: TopicSummary; subjectName?: string; loading?: boolean; doneText?: string }) {
  if (loading) {
    return (
      <section className="next-card" aria-busy="true">
        <p className="muted">กำลังโหลดความคืบหน้า…</p>
      </section>
    );
  }
  if (!topic) {
    return (
      <section className="next-card">
        <p className="eyebrow">เรียนครบแล้ว</p>
        <h2>{doneText ?? "ทุกหัวข้ออยู่ระดับชำนาญขึ้นไป"}</h2>
        <p className="muted">ไปที่หน้าทบทวนเพื่อรักษาความจำ แล้วรอหัวข้อใหม่</p>
      </section>
    );
  }
  return (
    <section className="next-card" aria-labelledby="next-h">
      <p className="eyebrow" id="next-h">
        เรียนต่อ
      </p>
      <h2>{topic.title.th}</h2>
      <p className="muted">{topic.summary}</p>
      <div className="row">
        <Link className="btn primary" href={`/topic/${topic.id}/`}>
          เปิดบทเรียน
        </Link>
        {topic.problemCount > 0 && (
          <Link className="btn" href={`/topic/${topic.id}/practice/`}>
            ข้ามไปทำโจทย์
          </Link>
        )}
        <span className="muted small">
          {subjectName ? `${subjectName} · ` : ""}ประมาณ {topic.minutes} นาที · {topic.problemCount} ข้อ
        </span>
      </div>
    </section>
  );
}
