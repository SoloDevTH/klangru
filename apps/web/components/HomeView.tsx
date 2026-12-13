"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Subject, TopicSummary } from "@klangru/schema";
import { NextCard } from "./NextCard";
import { setSettings, update, useProgress } from "@/lib/progress";
import { pickNext, statusOf, summarize } from "@/lib/topic-status";

const READY_LIMIT = 6;

/** เลือกวิชาที่สนใจ (ครั้งแรกที่เปิดแอป หรือเมื่อกด "เปลี่ยนวิชาที่สนใจ") */
function SubjectPicker({ subjects, initial, onSave, onSkip }: { subjects: Subject[]; initial: string[]; onSave: (ids: string[]) => void; onSkip: () => void }) {
  const [picked, setPicked] = useState<string[]>(initial);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return (
    <section className="next-card" aria-labelledby="pick-h">
      <p className="eyebrow">เริ่มต้น</p>
      <h2 id="pick-h">อยากเรียนวิชาไหนก่อน</h2>
      <p className="muted">เลือกได้หลายวิชา เราจะแนะนำหัวข้อถัดไปจากวิชาที่เลือก เปลี่ยนใจทีหลังได้ และวิชาอื่นยังเปิดอ่านได้ตลอด</p>
      <div className="chips" role="group" aria-label="วิชาที่สนใจ">
        {subjects.map((s) => (
          <button key={s.id} type="button" className="chip" aria-pressed={picked.includes(s.id)} onClick={() => toggle(s.id)}>
            {s.title.th}
          </button>
        ))}
      </div>
      <div className="row">
        <button type="button" className="btn primary" disabled={!picked.length} onClick={() => onSave(picked)}>
          {picked.length ? `เริ่มเรียน (${picked.length} วิชา)` : "เลือกอย่างน้อย 1 วิชา"}
        </button>
        <button type="button" className="btn ghost" onClick={onSkip}>
          ข้าม ดูทุกวิชา
        </button>
        <Link className="btn ghost" href="/placement/">
          ไม่แน่ใจว่าเริ่มตรงไหน ลองวัดระดับ
        </Link>
      </div>
    </section>
  );
}

export function HomeView({ subjects, topics }: { subjects: Subject[]; topics: TopicSummary[] }) {
  const progress = useProgress();
  const [editing, setEditing] = useState(false);
  const ids = useMemo(() => new Set(topics.map((t) => t.id)), [topics]);
  const subjectName = useMemo(() => Object.fromEntries(subjects.map((s) => [s.id, s.title.th])), [subjects]);
  const bySubject = useMemo(() => {
    const m = new Map<string, TopicSummary[]>();
    for (const t of topics) m.set(t.subject, [...(m.get(t.subject) ?? []), t]);
    return m;
  }, [topics]);

  const chosen = progress?.settings.subjects;
  const focus = chosen && chosen.length ? chosen : null;
  const status = (t: TopicSummary) => statusOf(t, ids, progress);
  const pool = focus ? topics.filter((t) => focus.includes(t.subject)) : topics;
  const next = progress ? pickNext(pool, status) : undefined;
  const ready = progress ? pool.filter((t) => status(t) === "ready" && t.id !== next?.id).slice(0, READY_LIMIT) : [];
  const ordered = focus ? [...subjects.filter((s) => focus.includes(s.id)), ...subjects.filter((s) => !focus.includes(s.id))] : subjects;
  const save = (list: string[]) => {
    update((p) => setSettings(p, { subjects: list }));
    setEditing(false);
  };

  return (
    <div className="stack-lg">
      {progress && (chosen === undefined || editing) ? (
        <SubjectPicker subjects={subjects} initial={chosen ?? []} onSave={save} onSkip={() => save([])} />
      ) : (
        <NextCard topic={next} subjectName={next ? subjectName[next.subject] : undefined} loading={progress === null} doneText={focus ? "ทุกหัวข้อในวิชาที่เลือกอยู่ระดับชำนาญขึ้นไป" : undefined} />
      )}

      <section className="stack" aria-labelledby="subj-h">
        <div className="section-head">
          <h2 id="subj-h">วิชาทั้งหมด</h2>
          {progress && chosen !== undefined && !editing && (
            <button type="button" className="btn ghost small" onClick={() => setEditing(true)}>
              เปลี่ยนวิชาที่สนใจ
            </button>
          )}
        </div>
        <ul className="subject-grid">
          {ordered.map((s) => {
            const list = bySubject.get(s.id) ?? [];
            const sum = summarize(list, progress);
            const pct = list.length ? Math.round((sum.proficient / list.length) * 100) : 0;
            return (
              <li key={s.id} style={{ ["--subject" as string]: s.color }}>
                <Link href={`/subject/${s.id}/`} className="subject-card">
                  <span className="subject-name">
                    {s.title.th}
                    {focus?.includes(s.id) && <span className="status status-l1">วิชาที่เลือก</span>}
                  </span>
                  <span className="muted small subject-desc">{s.description}</span>
                  <span className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={list.length} aria-valuenow={sum.proficient} aria-label={`ผ่านระดับชำนาญ ${sum.proficient} จาก ${list.length} หัวข้อ`}>
                    <span style={{ width: `${pct}%` }} />
                  </span>
                  <span className="small muted tabular">
                    {list.length} หัวข้อ{progress && sum.started > 0 ? ` · เริ่มแล้ว ${sum.started} · ชำนาญ ${sum.proficient}` : ""}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {ready.length > 0 && (
        <section className="stack" aria-labelledby="ready-h">
          <h2 id="ready-h">พร้อมเรียนตอนนี้</h2>
          <ul className="ready-list">
            {ready.map((t) => (
              <li key={t.id} style={{ ["--subject" as string]: subjects.find((s) => s.id === t.subject)?.color }}>
                <div className="topic-list-body">
                  <Link href={`/topic/${t.id}/`} className="topic-link">
                    {t.title.th}
                  </Link>
                  <span className="muted small">
                    {subjectName[t.subject]} · ประมาณ {t.minutes} นาที · {t.problemCount} ข้อ
                  </span>
                </div>
                <span className="status status-ready">พร้อมเรียน</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
