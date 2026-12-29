import type { PictureLayer } from "./layers";
export type Item = Record<string, string>;
export type PropValue = string | boolean | string[] | Item[];
export type BlockProps = Record<string, PropValue | undefined>;

export interface Block {
  id: string;
  type: string;
  variant: string;
  props: BlockProps;
  hidden?: boolean;
  /** Vị trí ở chế độ tự do, tính trên trang rộng 1200 */
  pos?: BlockPosition;
}

export interface BlockPosition {
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
}

export interface PageTheme {
  style?: string;
  bg?: string;
  text?: string;
  accent?: string;
  font?: string;
  radius?: string;
  density?: string;
  profession?: string;
  /** Ngôn ngữ của trang, người xem luôn thấy trang bằng ngôn ngữ này */
  lang?: string;
  /** "on" thì portfolio cũng có không khí lễ trong những ngày lễ */
  festival?: string;
  /** "on" thì người xem còn dạo được portfolio này như một con phố */
  game?: string;
  /** "on" cho mọi khối chuyển động, "off" cho mọi khối đứng yên, trống thì theo từng mẫu khối */
  animate?: string;
}

export interface PageDoc {
  version: 1;
  /** guided: khối xếp lần lượt, free: khối nằm đúng vị trí người dùng đặt */
  mode?: "guided" | "free";
  theme: PageTheme;
  blocks: Block[];
  components?: Record<string, CustomComponent>;
}

// ── Component tự thiết kế ─────────────────────────────────────────────
export interface Shape {
  id: string;
  kind: "text" | "rect" | "ellipse" | "line" | "path" | "image";
  x: number;
  y: number;
  w: number;
  h: number;
  rotate?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  radius?: number;
  text?: string;
  fontSize?: number;
  bold?: boolean;
  align?: "start" | "middle" | "end";
  d?: string;
  src?: string;
  /** Chỉ dùng trong cảnh tự ghép: gần hay xa, cách động, lật ngang */
  depth?: number;
  idle?: PictureLayer["idle"];
  flip?: boolean;
}

export interface Design {
  /** Cảnh ghép từ mảnh tranh, hiện thành nhiều lớp trôi lệch nhau */
  scene?: boolean;
  w: number;
  h: number;
  bg?: string;
  items: Shape[];
}

export interface CustomComponent {
  id: string;
  name: string;
  kind: "DESIGN" | "UPLOAD";
  design: Design | null;
  image_url: string | null;
  updated_at?: string;
}

// ── Dữ liệu hồ sơ mà các khối dùng chung ──────────────────────────────
export interface PortfolioData {
  owner: {
    username: string;
    email: string;
    images_url: string | null;
    major: string;
    title?: string | null;
    bio?: string | null;
    github?: string | null;
    linkedin?: string | null;
    website?: string | null;
    location?: string | null;
  };
  skills: { id: string; name: string; level: number | null; category: string | null }[];
  experiences: {
    id: string;
    company_name: string;
    position: string;
    start_date: string;
    end_date: string | null;
    description: string | null;
  }[];
  certificates: {
    id: string;
    name: string;
    organization: string | null;
    issue_date: string | null;
    credential_url: string | null;
    image_url: string | null;
  }[];
  projects: ProjectData[];
  articles: {
    id: string;
    title: string;
    summary: string | null;
    content_url: string;
    publisher_name: string;
    category: string | null;
    published_at: string | null;
    thumbnail_url: string | null;
  }[];
  achievements: {
    id: string;
    title: string;
    description: string | null;
    metric_value: string | null;
    metric_unit: string | null;
    achieved_at: string | null;
    organization: string | null;
  }[];
  research: {
    id: string;
    title: string;
    organization: string | null;
    summary: string | null;
    file_url: string | null;
    published_at: string | null;
  }[];
}

export interface ProjectData {
  id: string;
  title: string;
  description: string | null;
  thumbnail: string | null;
  demo_url: string | null;
  github_url_fe: string | null;
  github_url_be: string | null;
  order_index?: number | null;
  is_active?: boolean;
  images: string[];
  tech: string[];
}

export interface EditorPage {
  slug: string;
  isPublic: boolean;
  countVisits: boolean;
  pro: boolean;
  /** Tên miền riêng đang mở portfolio này */
  domain: string | null;
  version: number;
  draft: PageDoc;
  publishedAt: string | null;
  /** Bản nháp đã khác bản người xem đang thấy */
  hasNews: boolean;
  updatedAt: string;
}

export interface PublicPage {
  slug: string;
  publishedAt: string;
  countVisits: boolean;
  pro: boolean;
  domain: string | null;
  doc: PageDoc;
  data: PortfolioData;
}
