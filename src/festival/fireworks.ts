// Pháo hoa trên canvas trong suốt. Mỗi khung hình cũ được làm mờ dần nên tia lửa để lại vệt sáng.

interface Spark { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; color: string; drag: number; fall: number; twinkle: number }
interface Rocket { x: number; y: number; fromY: number; toY: number; sway: number; age: number; life: number; burst: Burst; palette: string[] }
export type Burst = "peony" | "ring" | "willow" | "palm" | "cross";
export interface Flash { x: number; y: number; color: string }

const PALETTES = [["#ffc83d", "#ff9a1f", "#ffe9a8"], ["#ff5a3c", "#ff8a5c", "#ffc83d"], ["#9d7bff", "#c9b2ff", "#ff7ad1"], ["#3fe3b4", "#a5ffdf", "#ffd84d"], ["#ff5fae", "#ffa3d2", "#ffc83d"], ["#5cb8ff", "#b5e1ff", "#ffd84d"]];
const BURSTS: Burst[] = ["peony", "peony", "ring", "willow", "palm", "cross"];
const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];
const spread = (value: number) => value * (0.75 + Math.random() * 0.5);
const MAX_SPARKS = 1500;

export class Fireworks {
  /** 1 là đủ tia, máy yếu thì giảm */
  density = 1;
  private readonly pen: CanvasRenderingContext2D;
  private sparks: Spark[] = [];
  private rockets: Rocket[] = [];
  private width = 0;
  private height = 0;
  private unfaded = 0;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly onFlash?: (flash: Flash) => void) {
    this.pen = canvas.getContext("2d")!;
  }

  resize(width: number, height: number, ratio: number) {
    this.width = width;
    this.height = height;
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.pen.setTransform(this.canvas.width / width, 0, 0, this.canvas.height / height, 0, 0);
  }

  /** x, y tính theo phần của khung, từ 0 tới 1 */
  launch(x: number, y: number, burst: Burst = pick(BURSTS), palette = pick(PALETTES)) {
    const toY = y * this.height;
    const fromY = this.height * 1.02;
    this.rockets.push({ x: x * this.width, y: fromY, fromY, toY, sway: (Math.random() - 0.5) * 26, age: 0, life: 0.75 + ((fromY - toY) / this.height) * 0.5, burst, palette });
  }

  /** Nổ thành chữ, dùng cho con số của năm mới */
  write(text: string, x: number, y: number, size: number, font: string) {
    const board = document.createElement("canvas");
    const width = board.width = Math.ceil(size * text.length * 0.8);
    const height = board.height = Math.ceil(size * 1.2);
    const pen = board.getContext("2d", { willReadFrequently: true })!;
    pen.font = `800 ${size}px ${font}`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText(text, width / 2, height / 2);
    const { data } = pen.getImageData(0, 0, width, height);
    const step = Math.max(4, Math.round(size / 30 / Math.sqrt(this.density)));
    // Lệch nhẹ khỏi lưới để không giống bảng đèn
    const shake = () => (Math.random() - 0.5) * step * 0.9;
    const [left, top] = [x * this.width - width / 2, y * this.height - height / 2];
    for (let py = 0; py < height; py += step) for (let px = 0; px < width; px += step) {
      if (data[(py * width + px) * 4 + 3] < 128) continue;
      // Tia bay từ giữa ra đúng chỗ của nó rồi đứng lại, vì lực cản lớn
      const drag = 3.2;
      this.add({ x: x * this.width, y: y * this.height, vx: (left + px + shake() - x * this.width) * drag, vy: (top + py + shake() - y * this.height) * drag, age: 0, life: 3.4 + Math.random() * 0.9, size: Math.max(1.6, size / 80) * (0.6 + Math.random() * 0.8), color: pick(PALETTES[0]), drag, fall: 5, twinkle: 0.5 });
    }
    this.onFlash?.({ x, y, color: PALETTES[0][1] });
  }

  private add(spark: Spark) {
    if (this.sparks.length < MAX_SPARKS) this.sparks.push(spark);
  }

  private explode({ x, y, burst, palette }: Rocket) {
    const reach = Math.min(this.width, this.height * 1.3) * spread(0.36);
    const count = Math.round((burst === "ring" ? 60 : burst === "palm" ? 26 : burst === "cross" ? 48 : burst === "willow" ? 90 : 120) * this.density);
    const tilt = Math.random() * Math.PI;
    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2 + (burst === "peony" ? Math.random() * 0.1 : 0);
      const willow = burst === "willow";
      const drag = willow ? 1.5 : burst === "palm" ? 1.8 : 2.3;
      // Bông tròn là quả cầu nhìn từ phía trước, nên nhiều tia dồn ở viền hơn là ở giữa
      const power = burst === "ring" ? 1 : burst === "cross" ? 0.45 + 0.55 * Math.abs(Math.cos(angle * 2)) ** 3 : burst === "palm" ? spread(0.95) : Math.sqrt(1 - (Math.random() * 2 - 1) ** 2);
      let [vx, vy] = [Math.cos(angle) * power, Math.sin(angle) * power];
      if (burst === "ring") { const flat = vy * 0.42; [vx, vy] = [vx * Math.cos(tilt) - flat * Math.sin(tilt), vx * Math.sin(tilt) + flat * Math.cos(tilt)]; }
      this.add({
        x, y, vx: vx * reach * drag * 0.5, vy: vy * reach * drag * 0.5 - (willow ? 40 : 0), age: 0, life: spread(willow ? 2.7 : burst === "palm" ? 2.1 : 1.6),
        size: burst === "palm" ? 3.4 : willow ? 1.7 : 2.4, color: willow ? pick(PALETTES[0]) : burst === "cross" ? palette[index % 2] : power > 0.82 ? palette[0] : pick(palette), drag, fall: willow ? 62 : burst === "palm" ? 74 : 44, twinkle: Math.random() < 0.35 ? 1 : 0,
      });
    }
    this.onFlash?.({ x: x / this.width, y: y / this.height, color: palette[0] });
  }

  get idle() {
    return this.sparks.length === 0 && this.rockets.length === 0;
  }

  step(seconds: number) {
    const { pen, width, height } = this;
    const dt = Math.min(seconds, 0.05);
    // Mờ hai nhịp một lần: mỗi lần mờ quá ít thì vệt sáng không bao giờ tắt hẳn, do màu chỉ có 256 nấc
    this.unfaded += dt;
    if (this.unfaded > 0.03) {
      pen.globalCompositeOperation = "destination-out";
      pen.fillStyle = `rgba(0,0,0,${1 - Math.exp(-this.unfaded * 5.5)})`;
      pen.fillRect(0, 0, width, height);
      this.unfaded = 0;
    }
    pen.globalCompositeOperation = "lighter";
    pen.lineCap = "round";

    this.rockets = this.rockets.filter((rocket) => {
      const before = [rocket.x, rocket.y];
      rocket.age += dt;
      const done = Math.min(1, rocket.age / rocket.life);
      rocket.y = rocket.fromY + (rocket.toY - rocket.fromY) * (1 - (1 - done) ** 2.2);
      rocket.x += Math.cos(done * 5) * rocket.sway * dt;
      pen.globalAlpha = 0.9 * (1 - done * 0.5);
      pen.strokeStyle = "#ffe9b0";
      pen.lineWidth = 2.2;
      pen.beginPath(); pen.moveTo(before[0], before[1]); pen.lineTo(rocket.x, rocket.y); pen.stroke();
      if (done < 1) return true;
      this.explode(rocket);
      return false;
    });

    this.sparks = this.sparks.filter((spark) => {
      const [fromX, fromY] = [spark.x, spark.y];
      spark.age += dt;
      if (spark.age >= spark.life) return false;
      const slow = Math.exp(-spark.drag * dt);
      spark.vx *= slow;
      spark.vy = spark.vy * slow + spark.fall * dt;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      const left = 1 - spark.age / spark.life;
      const blink = spark.twinkle && left < 0.6 ? 1 - spark.twinkle * Math.random() * 0.8 : 1;
      pen.globalAlpha = Math.min(1, left * 1.7) * blink;
      pen.strokeStyle = spark.color;
      pen.lineWidth = spark.size * (0.45 + left * 0.75);
      pen.lineCap = "butt";
      pen.beginPath(); pen.moveTo(fromX, fromY); pen.lineTo(spark.x + 0.01, spark.y); pen.stroke();
      return true;
    });
    pen.globalAlpha = 1;
  }
}
