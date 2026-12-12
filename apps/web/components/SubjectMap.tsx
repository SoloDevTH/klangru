"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { TopicSummary } from "@klangru/schema";
import { useProgress } from "@/lib/progress";
import { statusClass, statusOf, statusText } from "@/lib/topic-status";

const NODE_W = 200;
const NODE_H = 84;
const COL_GAP = 64;
const ROW_GAP = 16;

function Pips({ level }: { level: number }) {
  return (
    <span className="pips" aria-hidden="true">
      {[1, 2, 3].map((i) => (
        <span key={i} className={i <= level ? "pip on" : "pip"} />
      ))}
    </span>
  );
}

/**
 * แผนที่ความรู้ของวิชาเดียว: คอลัมน์ตามความลึกของพื้นฐาน ลูกศรชี้จากพื้นฐานไปหัวข้อที่ต่อยอด
 * แสดงเฉพาะหัวข้อในวิชา แต่ถือว่าพื้นฐานจากวิชาอื่นที่ยังไม่ผ่านทำให้หัวข้อ "ควรเรียนพื้นฐานก่อน"
 */
export function SubjectMap({ topics, allIds, color }: { topics: TopicSummary[]; allIds: string[]; color: string }) {
  const progress = useProgress();
  const ids = useMemo(() => new Set(allIds), [allIds]);

  const layout = useMemo(() => {
    const cols = new Map<number, TopicSummary[]>();
    for (const t of topics) cols.set(t.depth, [...(cols.get(t.depth) ?? []), t]);
    const depths = [...cols.keys()].sort((a, b) => a - b);
    const pos = new Map<string, { x: number; y: number }>();
    let rows = 0;
    depths.forEach((d, col) => {
      const list = cols.get(d)!.sort((a, b) => a.order - b.order);
      list.forEach((t, i) => pos.set(t.id, { x: col * (NODE_W + COL_GAP), y: i * (NODE_H + ROW_GAP) }));
      rows = Math.max(rows, list.length);
    });
    return { pos, width: depths.length * (NODE_W + COL_GAP) - COL_GAP, height: rows * (NODE_H + ROW_GAP) - ROW_GAP };
  }, [topics]);

  return (
    <div className="map-scroll" tabIndex={0} role="region" aria-label="แผนที่ความรู้ของวิชา เลื่อนไปทางขวาเพื่อดูหัวข้อที่ยากขึ้น">
      <div className="map" style={{ width: layout.width, height: layout.height }}>
        <svg width={layout.width} height={layout.height} className="map-edges" aria-hidden="true">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="arrow-head" />
            </marker>
          </defs>
          {topics.flatMap((t) =>
            t.prerequisites
              .filter((p) => layout.pos.has(p))
              .map((p) => {
                const a = layout.pos.get(p)!;
                const b = layout.pos.get(t.id)!;
                const x1 = a.x + NODE_W, y1 = a.y + NODE_H / 2, x2 = b.x, y2 = b.y + NODE_H / 2;
                const mid = (x1 + x2) / 2;
                return <path key={`${p}>${t.id}`} d={`M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2 - 6},${y2}`} markerEnd="url(#arrow)" />;
              }),
          )}
        </svg>
        {topics.map((t) => {
          const s = statusOf(t, ids, progress);
          const p = layout.pos.get(t.id)!;
          return (
            <Link
              key={t.id}
              href={`/topic/${t.id}/`}
              className={`node node-${statusClass(s)}`}
              style={{ left: p.x, top: p.y, width: NODE_W, height: NODE_H, ["--subject" as string]: color }}
              aria-label={`${t.title.th}, ${statusText(s)}`}
            >
              <span className="node-title">{t.title.th}</span>
              <span className="node-meta">
                <span>{statusText(s)}</span>
                <Pips level={typeof s === "number" ? s : 0} />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
