// Tuyết, cánh hoa rơi và đèn trời bay lên, vẽ trên canvas trong suốt.

export type DriftKind = "snow" | "petal" | "lantern";
interface Piece { x: number; y: number; near: number; turn: number; spin: number; phase: number; vx: number; vy: number; picture: number; guest: boolean }

const ART = "/art/le-hoi/bay";
const PICTURES: Record<DriftKind, string[]> = {
  snow: [],
  petal: ["dao-1", "dao-2", "dao-3", "dao-4", "dao-1", "dao-3", "mai-1", "mai-2", "hoa-dao", "hoa-mai"],
  lantern: ["den-1", "den-2", "den-1", "den-3", "den-4"],
};
/** Cỡ lớn nhất, tốc độ mỗi giây, và một mảnh trên bao nhiêu điểm ảnh vuông của khung */
const HABIT: Record<DriftKind, { size: number; speed: number; area: number; most: number }> = {
  snow: { size: 9, speed: 62, area: 6500, most: 190 },
  petal: { size: 30, speed: 58, area: 26_000, most: 46 },
  lantern: { size: 62, speed: -20, area: 62_000, most: 20 },
};
const SNOW = 32;

function snowflake(): HTMLCanvasElement {
  const dot = document.createElement("canvas");
  dot.width = dot.height = SNOW;
  const pen = dot.getContext("2d")!;
  const light = pen.createRadialGradient(SNOW / 2, SNOW / 2, 0, SNOW / 2, SNOW / 2, SNOW / 2);
  light.addColorStop(0, "#fff");
  light.addColorStop(0.45, "rgb(236 243 255 / 0.9)");
  light.addColorStop(1, "rgb(196 214 255 / 0)");
  pen.fillStyle = light;
  pen.fillRect(0, 0, SNOW, SNOW);
  return dot;
}

export class Drift {
  /** 1 là đủ, máy yếu thì giảm */
  density = 1;
  private readonly pen: CanvasRenderingContext2D;
  private readonly pictures: (HTMLCanvasElement | HTMLImageElement)[];
  private pieces: Piece[] = [];
  private width = 0;
  private height = 0;
  private time = 0;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly kind: DriftKind, onLoad?: () => void) {
    this.pen = canvas.getContext("2d")!;
    this.pictures = kind === "snow" ? [snowflake()] : PICTURES[kind].map((name) => {
      const image = new Image();
      if (onLoad) image.onload = onLoad;
      image.src = `${ART}/${name}.webp`;
      return image;
    });
  }

  resize(width: number, height: number, ratio: number) {
    this.width = width;
    this.height = height;
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.pen.setTransform(this.canvas.width / width, 0, 0, this.canvas.height / height, 0, 0);
  }

  private make(x: number, y: number, guest = false): Piece {
    const near = 0.35 + Math.random() ** 1.6 * 0.65;
    const push = guest ? 170 : 0;
    const way = Math.random() * Math.PI * 2;
    return {
      x, y, near, guest, phase: Math.random() * 7, turn: this.kind === "petal" ? Math.random() * 7 : 0,
      spin: this.kind === "petal" ? (Math.random() - 0.5) * 1.8 : 0,
      vx: Math.cos(way) * push * Math.random(), vy: Math.sin(way) * push * Math.random() - push * 0.4,
      picture: Math.floor(Math.random() * this.pictures.length),
    };
  }

  /** Tung thêm một nắm ở chỗ vừa chạm */
  toss(x: number, y: number) {
    const count = this.kind === "lantern" ? 1 : 12;
    if (this.pieces.length < 320) for (let index = 0; index < count; index += 1) this.pieces.push(this.make(x, y, true));
  }

  /** `more` tắt thì những mảnh đang bay đi hết khung rồi thôi */
  step(seconds: number, more = true) {
    const dt = Math.min(seconds, 0.05);
    const { size, speed, area, most } = HABIT[this.kind];
    this.time += dt;
    if (more) {
      const want = Math.min(most, (this.width * this.height) / area) * this.density;
      const first = !this.pieces.length;
      // Lần đầu thì rải khắp khung, sau đó mảnh mới đi vào từ mép
      while (this.pieces.length < want) this.pieces.push(this.make(Math.random() * this.width, first || this.pieces.length < want - 3 ? Math.random() * this.height : speed > 0 ? -size : this.height + size));
    }
    const wind = Math.sin(this.time * 0.21) * 16 + 10;
    this.pieces = this.pieces.filter((piece) => {
      piece.vx *= 1 - dt * 1.7;
      piece.vy *= 1 - dt * 1.7;
      piece.x += (piece.vx + (wind + Math.sin(this.time * 0.9 + piece.phase) * 20) * (speed > 0 ? 1 : 0.35) * piece.near) * dt;
      piece.y += (piece.vy + speed * piece.near) * dt;
      piece.turn += piece.spin * dt;
      const gone = speed > 0 ? piece.y > this.height + size : piece.y < -size * 2;
      if (gone) {
        if (piece.guest || !more) return false;
        piece.y = speed > 0 ? -size : this.height + size;
        piece.x = Math.random() * this.width;
      }
      if (piece.x > this.width + size) piece.x = -size;
      if (piece.x < -size) piece.x = this.width + size;
      return true;
    });
    this.draw();
  }

  draw() {
    const { pen } = this;
    pen.clearRect(0, 0, this.width, this.height);
    for (const piece of this.pieces) {
      const picture = this.pictures[piece.picture];
      const wide = picture.width;
      if (!wide) continue;
      const scale = (HABIT[this.kind].size * piece.near) / Math.max(wide, picture.height);
      pen.save();
      pen.globalAlpha = this.kind === "snow" ? 0.35 + piece.near * 0.65 : 0.55 + piece.near * 0.45;
      pen.translate(piece.x, piece.y);
      if (this.kind === "petal") {
        pen.rotate(piece.turn);
        // Cánh hoa lật mặt khi rơi nên bề ngang co lại rồi mở ra
        pen.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(this.time * 1.3 * (0.6 + piece.near) + piece.phase)));
      } else if (this.kind === "lantern") pen.rotate(Math.sin(this.time * 0.8 + piece.phase) * 0.07);
      pen.drawImage(picture, (-wide / 2) * scale, (-picture.height / 2) * scale, wide * scale, picture.height * scale);
      pen.restore();
    }
  }

  get idle() { return !this.pieces.length; }
}
