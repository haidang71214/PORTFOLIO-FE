// Tranh nhiều lớp: từng phần của tranh là một ảnh riêng, xếp từ xa tới gần.

export interface PictureLayer {
  src: string;
  /** Vị trí trên tranh gốc: x, y, rộng, cao. Bỏ trống là phủ kín tranh */
  box?: [number, number, number, number];
  /** 0 là rất xa, gần như đứng yên. 1 là gần nhất, trôi nhiều nhất */
  depth: number;
  idle?: "float" | "ride" | "breathe" | "drift";
}

export interface LayeredScene {
  width: number;
  height: number;
  layers: PictureLayer[];
}

/** Tranh có sẵn đã tách lớp, tra theo ảnh gốc */
export const LAYERED_ART: Record<string, LayeredScene> = {
  "/art/xuong-doc.webp": {
    width: 1536, height: 1024,
    layers: [
      { src: "/art/xuong-doc/troi.webp", depth: 0 },
      { src: "/art/xuong-doc/bien.webp", box: [728, 404, 744, 324], depth: 0.1 },
      { src: "/art/xuong-doc/pho.webp", box: [667, 497, 858, 443], depth: 0.26 },
      { src: "/art/xuong-doc/dieu.webp", box: [780, 185, 423, 206], depth: 0.4, idle: "float" },
      { src: "/art/xuong-doc/nha.webp", box: [0, 0, 802, 930], depth: 0.46 },
      { src: "/art/xuong-doc/duong.webp", box: [0, 721, 1536, 303], depth: 0.56 },
      { src: "/art/xuong-doc/be.webp", box: [236, 77, 614, 777], depth: 0.68, idle: "ride" },
      { src: "/art/xuong-doc/cot.webp", box: [798, 0, 738, 868], depth: 0.86 },
    ],
  },
  "/art/pho-hoi-an.webp": {
    width: 1536, height: 1024,
    layers: [
      { src: "/art/pho-hoi-an/troi.webp", depth: 0 },
      { src: "/art/pho-hoi-an/may.webp", box: [138, 125, 1398, 293], depth: 0.08, idle: "drift" },
      { src: "/art/pho-hoi-an/dieu.webp", box: [973, 161, 62, 231], depth: 0.16, idle: "float" },
      { src: "/art/pho-hoi-an/pho-xa.webp", box: [0, 432, 1536, 592], depth: 0.22 },
      { src: "/art/pho-hoi-an/duong.webp", box: [0, 676, 1536, 196], depth: 0.5 },
      { src: "/art/pho-hoi-an/nha.webp", box: [0, 160, 1536, 573], depth: 0.46 },
      { src: "/art/pho-hoi-an/nuoc.webp", box: [0, 870, 1536, 154], depth: 0.52 },
      { src: "/art/pho-hoi-an/nguoi.webp", box: [139, 510, 1092, 312], depth: 0.62 },
      { src: "/art/pho-hoi-an/truoc.webp", box: [0, 377, 1536, 509], depth: 1 },
    ],
  },
};
