"use client";

import { useEffect, useRef } from "react";

const [WIDTH, HEIGHT] = [1536, 1024];

/** [trái, trên, phải, dưới] của từng nét ký hoạ trong tranh, theo thứ tự được vẽ ra. Xe hàng đã tô màu vẽ sau cùng */
const SKETCHES = [
  [36, 16, 455, 462],
  [50, 470, 460, 730],
  [50, 734, 445, 972],
  [495, 738, 745, 960],
  [800, 682, 1055, 945],
  [1022, 40, 1170, 398],
  [1180, 58, 1412, 365],
  [1298, 254, 1520, 498],
  [1100, 362, 1258, 772],
  [1112, 746, 1512, 946],
  [492, 34, 1008, 680],
];

const percent = (value: number, whole: number) => `${((value / whole) * 100).toFixed(3)}%`;

/** Trang ký hoạ được vẽ dần một lần khi cuộn tới, xong thì đứng yên và luôn nét */
export function SketchPicture() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    // Đã thấy tranh rồi thì để yên, không che lại để vẽ
    if (!root || root.getBoundingClientRect().top < window.innerHeight) return;
    root.dataset.draw = "wait";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      root.dataset.draw = "run";
      observer.disconnect();
    }, { threshold: 0.35 });
    observer.observe(root);
    return () => { observer.disconnect(); delete root.dataset.draw; };
  }, []);

  return (
    <div ref={ref} className="hm-sketch" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/so-phac-thao.webp" srcSet="/art/nho/so-phac-thao-960.webp 960w, /art/so-phac-thao.webp 1536w" sizes="(max-width: 900px) 100vw, 1000px" width={WIDTH} height={HEIGHT} alt="" loading="lazy" draggable={false} />
      {SKETCHES.map(([left, top, right, bottom], index) => (
        <i key={index} style={{ left: percent(left, WIDTH), top: percent(top, HEIGHT), width: percent(right - left, WIDTH), height: percent(bottom - top, HEIGHT), animationDelay: `${index * 170}ms` }} />
      ))}
    </div>
  );
}
