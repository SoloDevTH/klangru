"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { Subject, TopicSummary } from "@klangru/schema";
import { NextCard } from "./NextCard";
import { SubjectMap } from "./SubjectMap";
import { useProgress } from "@/lib/progress";
import { pickNext, statusClass, statusOf, statusText, summarize } from "@/lib/topic-status";
import { unitLabel, unitSlug } from "@/lib/units";

interface Unit {
  slug: string;
  label: string;
  topics: TopicSummary[];
}

/** หน้ารายวิชา: ความคืบหน้า หัวข้อถัดไป หัวข้อแยกตามหน่วย (พร้อมบอกว่าต่อจากหัวข้อไหน) และแผนที่ความรู้ */
export function SubjectView({ subject, topics, others }: { subject: Subject; topics: TopicSummary[]; others: TopicSummary[] }) {
  const progress = useProgress();
  const all = useMemo(() => [...topics, ...others], [topics, others]);
  const ids = useMemo(() => new Set(all.map((t) => t.id)), [all]);
  const byId = useMemo(() => new Map(all.map((t) => [t.id, t])), [all]);
  const status = (t: TopicSummary) => statusOf(t, ids, progress);
  const sum = summarize(topics, progress);
  const next = progress ? pickNext(topics, status) : undefined;

  const units = useMemo(() => {
    const m = new Map<string, Unit>();
    for (const t of [...topics].sort((a, b) => a.order - b.order)) {
      const slug = unitSlug(t.id);
      const label = unitLabel(subject.id, t.id) ?? "หัวข้ออื่น ๆ";
      if (!m.has(slug)) m.set(slug, { slug, label, topics: [] });
      m.get(slug)!.topics.push(t);
    }
    return [...m.values()];
  }, [topics, subject.id]);

  return (
    <div className="stack-lg">
      <header className="stack">
        <p className="eyebrow">
          <Link href="/">เรียน</Link> · วิชา
        </p>
        <h1>{subject.title.th}</h1>
        <p className="muted">{subject.description}</p>
        {progress && (
          <p className="small tabular">
            {topics.length} หัวข้อ · เริ่มแล้ว {sum.started} · ผ่านระดับชำนาญ {sum.proficient}
          </p>
        )}
      </header>

      <NextCard topic={next} loading={progress === null} doneText={`ทุกหัวข้อของ${subject.title.th}อยู่ระดับชำนาญขึ้นไป`} />

      <section className="stack-lg" aria-labelledby="units-h">
        <div className="section-head">
          <h2 id="units-h">หัวข้อแยกตามหน่วย</h2>
          <p className="muted small">แต่ละหัวข้อบอกว่าต่อจากหัวข้อไหน เรียนตามลำดับในหน่วยได้เลย</p>
        </div>
        {units.length > 1 && (
          <nav aria-label="ข้ามไปหน่วย" className="chips">
            {units.map((u) => (
              <a key={u.slug} href={`#unit-${u.slug}`} className="chip">
                {u.label} <span className="muted tabular">{u.topics.length}</span>
              </a>
            ))}
          </nav>
        )}
        {units.map((u) => {
          const s = summarize(u.topics, progress);
          return (
            <section key={u.slug} id={`unit-${u.slug}`} className="stack" aria-labelledby={`unit-h-${u.slug}`} style={{ ["--subject" as string]: subject.color }}>
              <div className="section-head">
                <h3 id={`unit-h-${u.slug}`}>{u.label}</h3>
                <span className="small muted tabular">
                  {progress ? `ผ่านระดับชำนาญ ${s.proficient} จาก ${u.topics.length}` : `${u.topics.length} หัวข้อ`}
                </span>
              </div>
              <ol className="topic-list">
                {u.topics.map((t, i) => {
                  const st = status(t);
                  const prereqs = t.prerequisites.map((p) => byId.get(p)).filter((p): p is TopicSummary => !!p);
                  return (
                    <li key={t.id}>
                      <span className="order">{i + 1}</span>
                      <div className="topic-list-body">
                        <Link href={`/topic/${t.id}/`} className="topic-link">
                          {t.title.th}
                        </Link>
                        <span className="muted small">
                          ความยาก {t.difficulty} · {t.problemCount} ข้อ
                          {prereqs.length > 0 && (
                            <>
                              {" · ต่อจาก "}
                              {prereqs.map((p, k) => (
                                <span key={p.id}>
                                  {k > 0 && ", "}
                                  <Link href={`/topic/${p.id}/`}>{p.title.th}</Link>
                                  {p.subject !== subject.id && " (วิชาอื่น)"}
                                </span>
                              ))}
                            </>
                          )}
                        </span>
                      </div>
                      <span className={`status status-${statusClass(st)}`}>{statusText(st)}</span>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </section>

      <section className="stack" aria-labelledby="map-h">
        <details className="curriculum">
          <summary id="map-h">ดูแผนที่ความรู้ของวิชา (ลูกศรชี้จากพื้นฐานไปหัวข้อที่ต่อยอด)</summary>
          <SubjectMap topics={topics} allIds={all.map((t) => t.id)} color={subject.color} />
        </details>
      </section>
    </div>
  );
}
