import type { PictureLayer } from "@/builder/layers";
import type { FestivalId } from "./dates";
import type { DriftKind } from "./drift";

type SceneLayer = Pick<PictureLayer, "depth" | "idle"> & { name: string };

export interface FestivalScene {
  /** `{}` là năm */
  title: string;
  lead: string;
  until: string;
  wish: string;
  effect: "fireworks" | DriftKind;
  /** Từ xa tới gần, ảnh ở /art/le-hoi/<id>/<name>.webp */
  layers: SceneLayer[];
  /** Món treo cạnh tên web */
  charm: string;
}

const BACK: SceneLayer = { name: "nen", depth: 0.12 };
const BRANCH: SceneLayer = { name: "canh", depth: 0.75 };
const FRONT: SceneLayer = { name: "truoc", depth: 1 };

export const SCENES: Record<FestivalId, FestivalScene> = {
  "tet-duong": {
    title: "Chào năm {}", lead: "Năm mới, thay áo mới cho portfolio. Đổi một phong cách, thêm dự án vừa xong rồi gửi link đi.",
    until: "là tới giao thừa", wish: "Chúc mừng năm mới {}", effect: "fireworks", layers: [BACK, FRONT], charm: "bay/den-4",
  },
  "giang-sinh": {
    title: "Giáng sinh an lành", lead: "Tuyết rơi, đèn sáng. Gói những dự án đẹp nhất năm nay vào một trang rồi gửi tặng chính mình.",
    until: "là tới Giáng sinh", wish: "Giáng sinh an lành", effect: "snow", layers: [BACK, BRANCH, FRONT], charm: "giang-sinh/treo",
  },
  "tet-nguyen-dan": {
    title: "Chào xuân {}", lead: "Nhà thay hoa mới, portfolio cũng thay áo mới. Chọn một phong cách rồi khai xuân bằng trang của bạn.",
    until: "là tới giao thừa", wish: "Chúc mừng năm mới {}", effect: "petal", layers: [BACK, BRANCH, FRONT], charm: "tet-nguyen-dan/treo",
  },
  "trung-thu": {
    title: "Trung thu trăng sáng", lead: "Thắp một chiếc đèn, thả một điều ước. Portfolio của bạn cũng xứng đáng được soi sáng.",
    until: "là tới rằm tháng Tám", wish: "Trung thu vui vẻ", effect: "lantern", layers: [BACK, FRONT], charm: "trung-thu/treo",
  },
};
