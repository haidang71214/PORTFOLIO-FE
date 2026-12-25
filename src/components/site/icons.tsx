// Biểu tượng vẽ tay của web. Tên giống lucide-react để thay qua lại được.
// Tất cả nằm trong một ảnh (6 cột, mỗi ô 96px) nên trình duyệt chỉ tải một lần.
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };

const SHEET = "/art/ui/bieu-tuong.webp";
const CELL = 96;
const COLUMNS = 6;
const ROWS = 8;

const drawn = (index: number) =>
  function DrawnIcon({ size = 20, className, ...rest }: IconProps) {
    // Hình vẽ có nhiều chi tiết hơn nét mảnh nên cần to hơn một chút mới rõ
    const box = Number(size) + 4;
    const x = (index % COLUMNS) * CELL;
    const y = Math.floor(index / COLUMNS) * CELL;
    return (
      <svg width={box} height={box} viewBox={`${x} ${y} ${CELL} ${CELL}`} className={`ic ${className ?? ""}`} aria-hidden="true" {...rest}>
        <image href={SHEET} width={CELL * COLUMNS} height={CELL * ROWS} />
      </svg>
    );
  };

export const Pencil = drawn(0);
export const PenLine = Pencil;
export const SquarePen = Pencil;
export const Plus = drawn(1);
export const Trash2 = drawn(2);
export const Send = drawn(3);
export const Eye = drawn(4);
export const Settings = drawn(5);
export const LinkIcon = drawn(6);
export const ExternalLink = LinkIcon;
export const ImagePlus = drawn(7);
export const ImageIcon = ImagePlus;
export const Images = ImagePlus;
export const Palette = drawn(8);
export const Search = drawn(9);
export const Gift = drawn(10);
export const Star = drawn(11);
export const LayoutGrid = Plus;
export const House = drawn(12);
export const FolderKanban = drawn(13);
export const Shield = drawn(14);
export const LogOut = drawn(15);
export const Camera = drawn(16);
export const FileUp = drawn(17);
export const Database = drawn(18);
export const Copy = drawn(19);
export const Unlock = drawn(20);
export const Bell = drawn(21);
export const Smartphone = drawn(22);
export const Monitor = drawn(23);
export const ArrowLeft = drawn(24);
export const ArrowRight = drawn(25);
export const ArrowUp = drawn(26);
export const BringToFront = ArrowUp;
export const ArrowDown = drawn(27);
export const ChevronDown = ArrowDown;
export const SendToBack = ArrowDown;
export const Undo2 = drawn(28);
export const Redo2 = drawn(29);
export const Check = drawn(30);
export const X = drawn(31);
export const LifeBuoy = drawn(32);
export const AlertTriangle = drawn(33);
export const ShieldAlert = AlertTriangle;
export const CloudOff = AlertTriangle;
export const GripVertical = drawn(34);
export const Menu = drawn(35);
export const Mail = drawn(36);
export const Globe = drawn(37);
export const User = drawn(38);
export const Users = drawn(39);
export const Lock = drawn(40);
export const EyeOff = drawn(41);
export const Sun = drawn(42);
export const Moon = drawn(43);
export const Play = drawn(44);
export const Layers = drawn(45);
export const Sparkles = drawn(46);
export const PenTool = Sparkles;
export const Store = drawn(47);

/** Chong chóng quay trong lúc chờ */
export function Loader2({ size = 20, className, ...rest }: IconProps) {
  const box = Number(size) + 4;
  return (
    <svg width={box} height={box} viewBox="0 0 48 48" className={`ic ${className ?? ""}`} aria-hidden="true" stroke="#2b2350" strokeWidth="3" strokeLinejoin="round" {...rest}>
      <path d="M24 24 24 4Q38 4 38 14Z" fill="#fb6356" /><path d="M24 24 44 24Q44 38 34 38Z" fill="#fdc52f" />
      <path d="M24 24 24 44Q10 44 10 34Z" fill="#5fb35f" /><path d="M24 24 4 24Q4 10 14 10Z" fill="#57b4f0" />
      <circle cx="24" cy="24" r="4" fill="#fff6e2" />
    </svg>
  );
}

// Công cụ vẽ cần hình đơn giản, đọc nhanh nên giữ nét gốc
export { Circle, Minus, MousePointer2, Square, Type } from "lucide-react";
