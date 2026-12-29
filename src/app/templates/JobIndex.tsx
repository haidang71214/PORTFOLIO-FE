"use client";

import { useState } from "react";
import Image from "next/image";
import { PROFESSIONS } from "@/builder/professions";
import { useT } from "@/i18n";

/** Mục lục nghề ở đầu kho mẫu: sáu cột, tranh đổi theo nghề đang trỏ tới. [nghề, tranh, tâm dọc của tranh theo %] */
const COLUMNS: [group: string, jobs: [job: string, art: string, focus: number][]][] = [
  ["Công nghệ", [["lap-trinh", "tram-vu-tru", 55], ["lam-game", "tiem-bang-game", 60], ["ky-su", "tiem-xe", 45], ["nghien-cuu", "phong-lab-bien", 40]]],
  ["Kinh tế", [["kinh-te", "so-sach-chu-tiem", 40], ["marketing", "marketing", 35], ["luat", "luat", 60]]],
  ["Báo chí và hình ảnh", [["bao-chi", "nha-bao-cho-noi", 45], ["nhiep-anh", "nhiep-anh", 60], ["thiet-ke", "song-mau", 40], ["hoat-hinh", "nguoi-gac-rung", 15], ["kien-truc", "day-nha-pho", 60]]],
  ["Dạy học và chăm sóc", [["giao-vien", "lop-hoc", 60], ["sinh-vien", "sinh-vien", 40], ["y-te", "kham-luu-dong", 45], ["thu-y", "tram-cuu-ho", 55], ["the-thao", "duong-chay", 45]]],
  ["Làm bằng tay", [["thu-cong", "xuong-gom", 60], ["thoi-trang", "xuong-vai", 40], ["lam-dep", "tiem-toc", 40], ["nong-nghiep", "vuon-cam", 60]]],
  ["Đi và vui", [["du-lich", "deo-may", 45], ["su-kien", "mua-lan-dem", 40], ["am-nhac", "san-khau", 50], ["bep", "dau-bep", 45]]],
];

export function JobIndex({ job, counts, onPick }: { job: string; counts: Record<string, number>; onPick: (job: string) => void }) {
  const t = useT();
  const [near, setNear] = useState("");
  return (
    <div className="st-index" role="group" aria-label={t("Nghề")}>
      {COLUMNS.map(([group, jobs]) => {
        const seen = [near, job].find((id) => jobs.some(([item]) => item === id)) ?? jobs[0][0];
        return (
          <section key={group}>
            <div className="st-index-pic" aria-hidden="true">
              {jobs.map(([id, art, focus]) => <Image key={id} src={`/art/${art}.webp`} alt="" fill sizes="240px" data-on={id === seen || undefined} style={{ objectPosition: `50% ${focus}%` }} />)}
            </div>
            <h2>{t(group)}</h2>
            <ul>
              {jobs.map(([id]) => (
                <li key={id}>
                  <button type="button" aria-pressed={job === id} onClick={() => onPick(job === id ? "" : id)}
                    onPointerEnter={() => setNear(id)} onPointerLeave={() => setNear("")} onFocus={() => setNear(id)} onBlur={() => setNear("")}>
                    <span>{t(PROFESSIONS.find((item) => item.id === id)?.name ?? "")}</span> <small>{counts[id] ?? 0}</small>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
