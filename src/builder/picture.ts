import { LAYERED_ART } from "./layers";

// Tranh gốc rộng 1536 điểm ảnh, giải nén ra chiếm 6 MB bộ nhớ mỗi tấm.
// Bản nhỏ nằm trong /art/nho, tạo sẵn cho mọi tranh ngay trong /art
const OWN_ART = /^\/art\/([\w-]+)\.webp$/;
const CLOUD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/.+\.(?:png|jpe?g|webp))$/i;
const OWN_WIDTHS = [480, 960];
const CLOUD_WIDTHS = [480, 960, 1600];

/** Bản của ảnh vừa đủ cho bề rộng cần vẽ. Ảnh từ nơi khác giữ nguyên */
export function pictureAt(src: string, width: number): string {
  const own = OWN_ART.exec(src);
  if (own) {
    const size = OWN_WIDTHS.find((item) => item >= width);
    return size ? `/art/nho/${own[1]}-${size}.webp` : src;
  }
  const cloud = CLOUD.exec(src);
  return cloud ? `${cloud[1]}c_limit,f_auto,q_auto,w_${CLOUD_WIDTHS.find((item) => item >= width) ?? CLOUD_WIDTHS[2]}/${cloud[2]}` : src;
}

/** Trình duyệt tự chọn bản theo bề rộng ảnh trên màn hình */
export function pictureSet(src: string): { srcSet: string; sizes: string } | undefined {
  // Bản 960 khai là 1200: điện thoại màn hình rất nét vẫn dùng bản này, mắt không thấy khác mà nhẹ hơn hẳn
  const sizes = "auto, (max-width: 600px) 90vw, 100vw";
  if (OWN_ART.test(src)) return { srcSet: [...OWN_WIDTHS.map((width) => `${pictureAt(src, width)} ${width === 960 ? 1200 : width}w`), `${src} 1536w`].join(", "), sizes };
  if (CLOUD.test(src)) return { srcSet: CLOUD_WIDTHS.map((width) => `${pictureAt(src, width)} ${width === 960 ? 1200 : width}w`).join(", "), sizes };
}

const LAYER_FILES = new Set(Object.values(LAYERED_ART).flatMap((scene) => scene.layers.map((layer) => layer.src)));
/** Lớp tranh có sẵn, bản bằng nửa kích thước */
export const halfLayer = (src: string) => LAYER_FILES.has(src) ? src.replace("/art/", "/art/nho/") : pictureAt(src, 960);
