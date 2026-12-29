"use client";

import Image from "next/image";
import { PROFESSIONS } from "@/builder/professions";
import { useT } from "@/i18n";

/** Kệ nghề ở đầu kho mẫu: mỗi nghề là một gáy sách. [nghề, tranh, tâm ngang của tranh theo %] */
const SHELF: [group: string, spines: [job: string, art: string, focus: number][]][] = [
  ["Công nghệ", [["lap-trinh", "tram-vu-tru", 68], ["lam-game", "tiem-bang-game", 78], ["thiet-ke", "song-mau", 60], ["ky-su", "tiem-xe", 45], ["nghien-cuu", "phong-lab-bien", 22]]],
  ["Kinh tế", [["kinh-te", "so-sach-chu-tiem", 70], ["marketing", "marketing", 72], ["luat", "luat", 82]]],
  ["Báo chí và hình ảnh", [["bao-chi", "nha-bao-cho-noi", 28], ["nhiep-anh", "nhiep-anh", 14], ["hoat-hinh", "nguoi-gac-rung", 50], ["kien-truc", "nha-ong", 50], ["am-nhac", "san-khau", 66]]],
  ["Dạy học và chăm sóc", [["giao-vien", "lop-hoc", 48], ["sinh-vien", "sinh-vien", 47], ["y-te", "san-benh-vien", 60], ["thu-y", "tram-cuu-ho", 46], ["the-thao", "duong-chay", 88]]],
  ["Làm bằng tay", [["bep", "chao-lua", 78], ["thu-cong", "xuong-gom", 24], ["thoi-trang", "xuong-vai", 78], ["lam-dep", "tiem-toc", 56], ["nong-nghiep", "vuon-cam", 72]]],
  ["Đi và vui", [["du-lich", "deo-may", 80], ["su-kien", "mua-lan-dem", 72]]],
];
// Sách trên kệ cao thấp khác nhau
const TALL = [100, 91, 96, 87, 94];

export function JobShelf({ job, counts, onPick }: { job: string; counts: Record<string, number>; onPick: (job: string) => void }) {
  const t = useT();
  return (
    <div className="st-shelf" role="group" aria-label={t("Nghề")}>
      {SHELF.map(([group, spines], row) => (
        <div key={group} className="st-shelf-part" style={{ flexGrow: spines.length }} data-open={spines.some(([id]) => id === job) || undefined}>
          <div className="st-spines">
            {spines.map(([id, art, focus], at) => {
              const name = t(PROFESSIONS.find((item) => item.id === id)?.name ?? "");
              return (
                <button key={id} type="button" className="st-spine" aria-pressed={job === id} title={name} style={{ height: `${TALL[(at + row * 2) % TALL.length]}%` }}
                  onClick={({ currentTarget }) => { onPick(job === id ? "" : id); requestAnimationFrame(() => currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })); }}>
                  <Image src={`/art/${art}.webp`} alt="" fill sizes="360px" style={{ objectPosition: `${focus}% 50%` }} />
                  <span>{name}</span>
                  {job === id && <small>{t("{} mẫu", counts[id] ?? 0)}</small>}
                </button>
              );
            })}
          </div>
          <p>{t(group)}</p>
        </div>
      ))}
    </div>
  );
}
