import qrcode from "qrcode-generator";

/** Viền trắng quanh mã, thiếu nó nhiều máy không quét được */
const QUIET = 4;

export interface Qr { size: number; path: string }

/** Mã QR thành một nét vẽ. Các ô liền nhau trong hàng gộp làm một */
export function makeQr(text: string): Qr {
  const code = qrcode(0, "M");
  code.addData(text);
  code.make();
  const count = code.getModuleCount();
  let path = "";
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (!code.isDark(row, col)) continue;
      const from = col;
      while (col < count && code.isDark(row, col)) col += 1;
      path += `M${from + QUIET} ${row + QUIET}h${col - from}v1h${from - col}z`;
    }
  }
  return { size: count + QUIET * 2, path };
}

export const qrSvg = ({ size, path }: Qr) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${size}v${size}H0z"/><path fill="#1d1a3d" d="${path}"/></svg>`;

/** Ảnh PNG đủ nét để in lên danh thiếp */
export function qrPng({ size, path }: Qr): Promise<Blob | null> {
  const scale = Math.ceil(1200 / size);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size * scale;
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.scale(scale, scale);
  pen.fillStyle = "#1d1a3d";
  pen.fill(new Path2D(path));
  return new Promise((done) => canvas.toBlob(done, "image/png"));
}
