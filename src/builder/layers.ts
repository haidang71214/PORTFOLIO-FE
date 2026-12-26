// Tranh nhiều lớp: từng phần của tranh là một ảnh riêng, xếp từ xa tới gần.

export interface PictureLayer {
  src: string;
  /** Vị trí trên tranh gốc: x, y, rộng, cao. Bỏ trống là phủ kín tranh */
  box?: [number, number, number, number];
  /** 0 là rất xa, gần như đứng yên. 1 là gần nhất, trôi nhiều nhất */
  depth: number;
  idle?: "float" | "ride" | "breathe" | "drift" | "sway";
  flip?: boolean;
  /** Góc xoay, tính bằng độ */
  turn?: number;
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
      { src: "/art/pho-hoi-an/duong.webp", box: [0, 676, 1536, 196], depth: 0.45 },
      { src: "/art/pho-hoi-an/nha.webp", box: [0, 160, 1536, 573], depth: 0.46 },
      { src: "/art/pho-hoi-an/nuoc.webp", box: [0, 870, 1536, 154], depth: 0.52 },
      { src: "/art/pho-hoi-an/nguoi.webp", box: [139, 510, 1092, 312], depth: 0.62 },
      { src: "/art/pho-hoi-an/truoc.webp", box: [0, 377, 1536, 509], depth: 1 },
    ],
  },
  "/art/canh-trang.webp": {
    width: 1536, height: 1024,
    layers: [
      { src: "/art/canh-trang/troi.webp", depth: 0 },
      { src: "/art/canh-trang/rung-xa.webp", box: [0, 240, 1536, 520], depth: 0.14 },
      { src: "/art/canh-trang/cong.webp", box: [0, 230, 1536, 794], depth: 0.3 },
      { src: "/art/canh-trang/suong-mu.webp", box: [260, 603, 1064, 204], depth: 0.4, idle: "drift" },
      { src: "/art/canh-trang/nguoi.webp", box: [0, 502, 1536, 522], depth: 0.62 },
      { src: "/art/canh-trang/truoc.webp", depth: 1 },
    ],
  },
  "/art/ho-son-mai.webp": {
    width: 1536, height: 1024,
    layers: [
      { src: "/art/ho-son-mai/troi.webp", depth: 0 },
      { src: "/art/ho-son-mai/trang-lon.webp", box: [856, 71, 470, 368], depth: 0.05 },
      { src: "/art/ho-son-mai/may-bay.webp", box: [196, 80, 1327, 400], depth: 0.12, idle: "drift" },
      { src: "/art/ho-son-mai/nui.webp", box: [0, 321, 1536, 379], depth: 0.2 },
      { src: "/art/ho-son-mai/nuoc.webp", box: [0, 526, 1536, 498], depth: 0.34 },
      { src: "/art/ho-son-mai/thuyen-ca.webp", box: [363, 661, 820, 318], depth: 0.5, idle: "float" },
      { src: "/art/ho-son-mai/hac.webp", box: [277, 201, 579, 268], depth: 0.6, idle: "float" },
      { src: "/art/ho-son-mai/truoc.webp", box: [0, 250, 1536, 774], depth: 1 },
    ],
  },
  "/art/pho-pixel.webp": {
    width: 1536, height: 1024,
    layers: [
      { src: "/art/pho-pixel/troi.webp", depth: 0 },
      { src: "/art/pho-pixel/trang-lon.webp", box: [1120, 100, 160, 168], depth: 0.04 },
      { src: "/art/pho-pixel/may-bay.webp", box: [172, 120, 1308, 296], depth: 0.1, idle: "drift" },
      { src: "/art/pho-pixel/pho-xa.webp", box: [0, 336, 1536, 484], depth: 0.18 },
      { src: "/art/pho-pixel/nha.webp", box: [0, 260, 1536, 592], depth: 0.42 },
      { src: "/art/pho-pixel/duong.webp", box: [0, 840, 1536, 184], depth: 0.56 },
      { src: "/art/pho-pixel/nguoi.webp", box: [400, 788, 996, 168], depth: 0.62 },
      { src: "/art/pho-pixel/truoc.webp", box: [0, 16, 1428, 1008], depth: 1 },
    ],
  },
  "/art/vuon-cay.webp": {
    width: 1536, height: 1024,
    layers: [
      { src: "/art/vuon-cay/troi.webp", depth: 0 },
      { src: "/art/vuon-cay/doi-xa.webp", box: [0, 483, 1536, 541], depth: 0.14 },
      { src: "/art/vuon-cay/cay-giua.webp", box: [0, 375, 1536, 649], depth: 0.36 },
      { src: "/art/vuon-cay/loi-vao.webp", box: [0, 508, 1536, 516], depth: 0.6 },
      { src: "/art/vuon-cay/truoc.webp", box: [0, 232, 1536, 792], depth: 1 },
    ],
  },
  "/art/giao-thua.webp": {
    width: 1536, height: 1024,
    layers: [
      { src: "/art/le-hoi/tet-duong/nen.webp", depth: 0.08 },
      { src: "/art/le-hoi/tet-duong/truoc.webp", box: [0, 250, 1536, 774], depth: 1 },
    ],
  },
  "/art/dem-noel.webp": {
    width: 1536, height: 1024,
    layers: [
      { src: "/art/le-hoi/giang-sinh/nen.webp", depth: 0.08 },
      { src: "/art/le-hoi/giang-sinh/canh.webp", box: [1148, 0, 388, 413], depth: 0.7, idle: "drift" },
      { src: "/art/le-hoi/giang-sinh/truoc.webp", box: [0, 432, 1536, 592], depth: 1 },
    ],
  },
  "/art/cho-hoa-tet.webp": {
    width: 1536, height: 1024,
    layers: [
      { src: "/art/le-hoi/tet-nguyen-dan/nen.webp", depth: 0.08 },
      { src: "/art/le-hoi/tet-nguyen-dan/canh.webp", box: [847, 0, 689, 530], depth: 0.6, idle: "drift" },
      { src: "/art/le-hoi/tet-nguyen-dan/truoc.webp", box: [850, 456, 620, 559], depth: 1 },
    ],
  },
  "/art/ram-thang-tam.webp": {
    width: 1536, height: 1024,
    layers: [
      { src: "/art/le-hoi/trung-thu/nen.webp", depth: 0.08 },
      { src: "/art/le-hoi/trung-thu/truoc.webp", box: [0, 423, 1536, 601], depth: 1 },
    ],
  },
};
