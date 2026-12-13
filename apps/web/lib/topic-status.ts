import type { TopicSummary } from "@klangru/schema";
import { LEVEL_LABEL, type Level } from "./mastery.ts";
import { levelOf, type Progress } from "./progress-model.ts";

/** สถานะของหัวข้อบนแผนที่และรายการ: ยังขาดพื้นฐาน พร้อมเรียน หรือระดับความชำนาญ 1–3 */
export type Status = "locked" | "ready" | Level;

/** หัวข้อพร้อมเรียนเมื่อพื้นฐานทุกข้อ (ที่อยู่ในคลัง) ผ่านระดับ 1 แล้ว */
export function statusOf(t: TopicSummary, ids: Set<string>, p: Progress | null): Status {
  const level = levelOf(p, t.id);
  if (level > 0) return level;
  const prereqs = t.prerequisites.filter((id) => ids.has(id));
  return prereqs.every((id) => levelOf(p, id) >= 1) ? "ready" : "locked";
}

export const statusText = (s: Status) => (s === "locked" ? "ควรเรียนพื้นฐานก่อน" : s === "ready" ? "พร้อมเรียน" : LEVEL_LABEL[s]);
export const statusClass = (s: Status) => (typeof s === "number" ? `l${s}` : s);

/** หัวข้อที่ควรเรียนต่อ: ที่เริ่มแล้วแต่ยังเป็นระดับ 1 ก่อน แล้วจึงหัวข้อที่พร้อมเรียนตามลำดับ */
export function pickNext(topics: TopicSummary[], status: (t: TopicSummary) => Status): TopicSummary | undefined {
  return topics.find((t) => status(t) === 1) ?? topics.find((t) => status(t) === "ready");
}

/** สรุปความคืบหน้าของกลุ่มหัวข้อ: จำนวนที่ผ่านระดับ 2 ขึ้นไป และที่เริ่มแล้ว */
export function summarize(topics: TopicSummary[], p: Progress | null) {
  let started = 0, proficient = 0;
  for (const t of topics) {
    const l = levelOf(p, t.id);
    if (l >= 1) started++;
    if (l >= 2) proficient++;
  }
  return { total: topics.length, started, proficient };
}
