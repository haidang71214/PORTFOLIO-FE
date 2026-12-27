import { LAYERED_ART, type PictureLayer } from "./layers";
import type { Design, Shape } from "./types";
import { uid } from "./utils";

/** Mảnh tranh rời để ghép cảnh: tên tệp, tên, rộng, cao */
type Part = [file: string, name: string, w: number, h: number];
export interface PartSet { id: string; name: string; parts: Part[] }

export const PART_SETS: PartSet[] = [
  { id: "cay-la", name: "Cây lá", parts: [
    ["phuong", "Cây phượng", 397, 372],
    ["phuong-tim", "Phượng tím", 386, 372],
    ["lieu", "Cây liễu", 329, 344],
    ["dua", "Cây dừa", 269, 366],
    ["chuoi", "Bụi chuối", 340, 317],
    ["thong", "Cây thông", 186, 367],
    ["truc", "Khóm trúc", 273, 341],
    ["cau", "Cây cau", 206, 395],
    ["bui-hoa", "Bụi hoa", 307, 226],
    ["co-lau", "Cỏ lau", 221, 230],
    ["duong-xi", "Dương xỉ", 314, 227],
    ["gian-hoa", "Giàn hoa", 302, 271],
    ["goc-cay", "Gốc cây", 238, 226],
    ["da", "Cây đa", 514, 400],
  ] },
  { id: "pho-hoi-an", name: "Phố Hội", parts: [
    ["nha-ong", "Nhà ống", 233, 517],
    ["nha-san-hoa", "Nhà sân hoa", 381, 321],
    ["cay-da", "Cây đa cổ", 464, 480],
    ["cay-cau", "Hàng cau", 201, 504],
    ["hoa-giay", "Hoa giấy", 350, 378],
    ["chau-cay", "Chậu cây", 256, 227],
    ["cau-be", "Cậu bé", 111, 316],
    ["xe-dap", "Xe đạp", 337, 232],
    ["xe-hang", "Xe hàng rong", 251, 301],
    ["meo", "Mèo", 105, 161],
    ["cot-dien", "Cột điện", 179, 433],
    ["dieu", "Con diều", 117, 353],
    ["may-lon", "Mây lớn", 316, 153],
    ["may-nho", "Mây nhỏ", 218, 100],
  ] },
  { id: "rung-dem", name: "Rừng đêm", parts: [
    ["nguoi-gac", "Người gác rừng", 198, 258],
    ["rua-da", "Rùa đá", 356, 211],
    ["tinh-linh-reu", "Tinh linh rêu", 211, 235],
    ["cong-den", "Cổng đền", 353, 390],
    ["cau-da", "Cầu đá", 522, 197],
    ["den-coc", "Đèn cóc", 174, 262],
    ["cay-da", "Cây đa đêm", 453, 481],
    ["cay-reu", "Cây rêu", 271, 448],
    ["da-reu", "Đá rêu", 283, 226],
    ["day-leo", "Dây leo", 213, 333],
    ["duong-xi", "Dương xỉ đêm", 355, 272],
    ["nam-xanh", "Nấm xanh", 228, 235],
    ["thuyen-go", "Thuyền gỗ", 341, 206],
    ["suong", "Sương", 292, 180],
  ] },
  { id: "son-mai", name: "Sơn mài", parts: [
    ["hac-bay", "Hạc bay", 374, 331],
    ["hac-dung", "Hạc đứng", 263, 364],
    ["ca-chep-1", "Cá chép đỏ", 195, 266],
    ["ca-chep-2", "Cá chép vàng", 199, 275],
    ["thuyen", "Thuyền nan", 371, 223],
    ["dinh", "Mái đình", 439, 213],
    ["nui-da-voi", "Núi đá vôi", 406, 315],
    ["trang", "Mặt trăng vàng", 301, 236],
    ["may", "Mây cuộn", 327, 206],
    ["song", "Sóng nước", 347, 228],
    ["sen", "Đầm sen", 391, 339],
    ["tre", "Khóm tre", 313, 349],
    ["cay-chuoi", "Cây chuối vàng", 325, 348],
  ] },
  { id: "pho-pixel", name: "Phố pixel", parts: [
    ["nguoi-giao-hang", "Người giao hàng", 131, 156],
    ["xe-may", "Xe máy", 217, 182],
    ["meo", "Mèo pixel", 101, 116],
    ["quan-ca-phe", "Quán cà phê", 375, 398],
    ["nha-ong", "Nhà ống pixel", 229, 465],
    ["vuon-san-thuong", "Vườn sân thượng", 290, 305],
    ["hang-mi", "Hàng mì", 267, 262],
    ["thap-nuoc", "Tháp nước", 189, 401],
    ["day-phoi", "Dây phơi", 327, 183],
    ["den-duong", "Đèn đường", 123, 292],
    ["cot-dien", "Cột điện pixel", 296, 308],
    ["cay-chau", "Cây trong chậu", 188, 290],
    ["trang", "Trăng pixel", 114, 120],
    ["may", "Mây pixel", 269, 128],
  ] },
  { id: "pho-nghe", name: "Phố nghề", parts: [
    ["phong-tranh", "Phòng tranh", 396, 328],
    ["xuong", "Xưởng thủ công", 391, 310],
    ["hieu-sach", "Hiệu sách", 351, 299],
    ["hom-thu", "Hòm thư", 177, 333],
    ["sap-hoa", "Sạp hoa", 328, 274],
    ["quan-tra", "Quán trà", 362, 262],
    ["truong-hoc", "Trường học", 353, 299],
    ["nha-den-long", "Nhà đèn lồng", 366, 275],
    ["cong-go", "Cổng gỗ", 368, 279],
    ["cau-go", "Cầu gỗ", 428, 186],
    ["ghe-cay-dai", "Ghế dưới cây đại", 373, 310],
    ["bang-go", "Bảng gỗ", 259, 271],
  ] },
  { id: "san-thuong", name: "Sân thượng", parts: [
    ["nhom-ban", "Nhóm bạn", 460, 313],
    ["co-gai-phao-bong", "Cô gái pháo bông", 180, 320],
    ["meo-cam", "Mèo cam", 132, 232],
    ["tuong-ngoi", "Tường ngói", 511, 219],
    ["hoa-giay", "Chậu hoa giấy", 317, 312],
    ["vuon-chau", "Vườn chậu", 368, 353],
    ["day-den", "Dây đèn", 466, 178],
    ["den-long", "Đèn lồng đỏ", 173, 321],
    ["ghe-may", "Ghế mây", 285, 295],
    ["ban-tra", "Bàn trà", 334, 282],
    ["bon-nuoc", "Bồn nước", 311, 343],
    ["day-phoi", "Cột dây phơi", 340, 356],
  ] },
  { id: "noel", name: "Giáng sinh", parts: [
    ["cay-thong", "Cây thông Noel", 273, 356],
    ["nguoi-tuyet", "Người tuyết", 255, 336],
    ["nha-tuyet", "Nhà gỗ phủ tuyết", 380, 349],
    ["tuan-loc", "Tuần lộc", 222, 351],
    ["hop-qua", "Hộp quà", 267, 256],
    ["vong-la", "Vòng lá", 287, 272],
    ["chuong", "Chuông vàng", 213, 249],
    ["keo-gay", "Kẹo gậy", 219, 262],
    ["den-tuyet", "Đèn phố tuyết", 140, 323],
    ["xe-truot", "Xe trượt", 323, 202],
    ["meo-khan", "Mèo quàng khăn", 209, 304],
    ["lo-suoi", "Lò sưởi", 324, 281],
  ] },
  { id: "tet", name: "Tết", parts: [
    ["hoa-dao", "Chậu hoa đào", 305, 314],
    ["hoa-mai", "Chậu hoa mai", 293, 316],
    ["cay-quat", "Chậu quất", 256, 317],
    ["banh-chung", "Bánh chưng", 348, 222],
    ["li-xi", "Bao lì xì", 306, 227],
    ["dua-hau", "Dưa hấu", 303, 225],
    ["mam-qua", "Mâm ngũ quả", 287, 270],
    ["long-den", "Lồng đèn tròn", 193, 341],
    ["mua-lan", "Múa lân", 302, 329],
    ["phao-giay", "Dây pháo giấy", 110, 351],
    ["be-ao-dai", "Bé áo dài", 171, 333],
    ["chim-en", "Chim én", 337, 265],
  ] },
  { id: "trung-thu", name: "Trung thu", parts: [
    ["den-ong-sao", "Đèn ông sao", 242, 308],
    ["den-ca-chep", "Đèn cá chép", 285, 286],
    ["trang-ram", "Trăng rằm", 266, 270],
    ["tho-ngoc", "Thỏ trắng", 196, 306],
    ["banh-nuong", "Bánh nướng", 352, 223],
    ["dau-lan", "Đầu lân", 269, 305],
    ["trong", "Trống", 282, 277],
    ["be-ruoc-den", "Bé rước đèn", 288, 292],
    ["cay-da-lang", "Cây đa làng", 361, 318],
    ["mat-na-ho", "Mặt nạ hổ", 270, 274],
    ["den-keo-quan", "Đèn kéo quân", 192, 312],
    ["hoa-sen", "Hoa sen", 328, 289],
  ] },
  { id: "phong-tranh", name: "Phòng tranh", parts: [
    ["khung-vang", "Khung vàng", 327, 363],
    ["gia-ve", "Giá vẽ", 181, 436],
    ["tuong", "Tượng đá", 207, 368],
    ["binh-hoa", "Bình mẫu đơn", 277, 412],
    ["ghe-nhung", "Ghế nhung", 346, 241],
    ["chau-oliu", "Chậu ô liu", 232, 507],
    ["nguoi-xem-nu", "Cô xem tranh", 132, 466],
    ["nguoi-xem-nam", "Ông xem tranh", 166, 458],
    ["meo", "Mèo xám", 220, 143],
    ["den-dong", "Đèn đồng", 171, 475],
    ["cua-vom", "Cửa vòm", 222, 458],
    ["day-ngan", "Dây ngăn", 292, 335],
  ] },
  { id: "tap-chi", name: "Góc phố tạp chí", parts: [
    ["ban-ca-phe", "Bàn cà phê", 285, 358],
    ["nguoi-doc-bao", "Cô đọc báo", 286, 407],
    ["danh-chu", "Máy đánh chữ", 257, 206],
    ["chong-sach", "Chồng sách", 242, 213],
    ["xe-dap", "Xe đạp hoa", 334, 379],
    ["cay-bach", "Cây bách", 124, 499],
    ["den-pho", "Đèn phố", 76, 520],
    ["sap-bao", "Sạp báo", 261, 414],
    ["bui-tu-cau", "Bụi tú cầu", 302, 295],
    ["cho-trang", "Chó trắng", 199, 268],
    ["nha-pho", "Nhà phố", 265, 431],
    ["anh-co", "Máy ảnh cổ", 142, 412],
  ] },
  { id: "ban-ve", name: "Bản vẽ", parts: [
    ["can-cau", "Cần cẩu", 363, 331],
    ["nha-cat", "Nhà cắt lớp", 293, 292],
    ["cau-vom", "Cầu vòm", 383, 205],
    ["dua", "Cây dừa xanh", 257, 325],
    ["cay-tron", "Cây tròn", 247, 260],
    ["thap-nuoc", "Tháp nước", 146, 283],
    ["xe-tai", "Xe tải", 396, 209],
    ["com-pa", "Com pa", 155, 273],
    ["banh-rang", "Bánh răng", 285, 213],
    ["ky-su", "Kỹ sư", 249, 291],
    ["thuyen-buom", "Thuyền buồm", 258, 254],
    ["tua-bin", "Tua bin gió", 202, 316],
  ] },
];

export const partSrc = (set: string, file: string) => `/art/manh/${set}/${file}.webp`;

/** Chỗ đứng, cỡ so với ảnh gốc và cách động hợp với từng loại mảnh. Mảnh không có tên ở đây đứng yên ở tầm giữa */
const HABITS: [name: RegExp, depth: number, size: number, idle?: PictureLayer["idle"]][] = [
  [/^trang(-ram)?$/, 0.05, 0.6],
  [/^(den-long|long-den|den-ong|den-ca|den-keo|day-den|phao-giay|vong-la|chuong)/, 0.8, 0.5, "float"],
  [/^(tuong-ngoi|bon-nuoc|day-phoi|lo-suoi|phong-tranh|xuong|hieu-sach|truong-hoc|sap-hoa|bang-go|cau-go)$/, 0.5, 1],
  [/^(co-gai|be-|tuan-loc|tho-|mua-lan)/, 0.7, 0.8, "breathe"],
  [/^chim-en$/, 0.25, 0.5, "float"],
  [/^(hop-qua|banh|li-xi|dua-hau|mam-qua|ban-tra|trong$|keo-gay|mat-na|dau-lan)/, 0.9, 0.5],
  [/^(may|suong)/, 0.12, 1, "drift"],
  [/^(dieu|hac-bay)$/, 0.25, 0.5, "float"],
  [/^nui/, 0.2, 1.3],
  [/^(nha|dinh|quan|thap|cong|cau-da|vuon)/, 0.45, 1.2],
  [/^(ca-chep|thuyen)/, 0.6, 0.6, "float"],
  [/^(cay-chau|chau)/, 0.9, 0.4],
  [/^(cay|phuong|lieu|dua|chuoi|thong|truc|cau$|da$|tre|day-leo)/, 0.6, 1.2, "sway"],
  [/^(nguoi|cau-be|tinh|hac)/, 0.7, 0.55, "breathe"],
  [/^(meo|rua)/, 0.75, 0.3, "breathe"],
  [/^xe/, 0.7, 0.6, "ride"],
  [/^(bui|co-lau|duong-xi|gian|goc|hoa|nam|sen)/, 0.9, 0.7, "sway"],
];

export const SCENE_SIZES = [["1536x1024", "Ngang"], ["1800x760", "Dải rộng"], ["1080x1350", "Dọc"], ["1200x1200", "Vuông"]] as const;

/** Mảnh mới nằm giữa cảnh, chân chạm phần ba dưới */
export function partShape(src: string, width: number, height: number, scene: Design, at?: [number, number]): Shape {
  const file = src.split("/").pop()!.replace(".webp", "");
  const [, depth = 0.5, size = 1, idle] = HABITS.find(([name]) => name.test(file)) ?? [];
  const [w, h] = [Math.round(width * size), Math.round(height * size)];
  const [x, y] = at ?? [scene.w / 2, scene.h * 0.62];
  return { id: uid(), kind: "image", src, x: Math.round(x - w / 2), y: Math.round(y - h / 2), w, h, depth, ...(idle && { idle }) };
}

/** Tranh nhiều lớp có sẵn, và nền phủ kín cả cảnh của nó */
export const BACKDROPS = Object.entries(LAYERED_ART).map(([art, { layers }]) => ({ art, src: layers[0].src }));

export const backdropShape = (src: string, scene: Design): Shape => ({ id: uid(), kind: "image", src, x: 0, y: 0, w: scene.w, h: scene.h, depth: 0 });

/** Tranh nhiều lớp có sẵn, mở ra thành cảnh sửa được */
export function sceneFromArt(art: string): Design {
  const { width, height, layers } = LAYERED_ART[art];
  return {
    scene: true, w: width, h: height, bg: "none",
    items: layers.map(({ src, box = [0, 0, width, height], depth, idle }) => ({ id: uid(), kind: "image", src, x: box[0], y: box[1], w: box[2], h: box[3], depth, ...(idle && { idle }) })),
  };
}

export const EMPTY_SCENE: Design = { scene: true, w: 1536, h: 1024, bg: "none", items: [] };
