"use client";

import { useEffect, useRef, useState } from "react";
import { afterScroll, isScrolling, runEffect, tooSlow, watchPace, weakDevice } from "../effects";
import { pictureAt } from "../picture";
import { ACTIONS, MAX_REGIONS, type Scene, type Weather } from "../scenes";

const WEATHER: Record<Weather, number> = { none: 0, fireflies: 1, rain: 2, dust: 3, snow: 4 };
const FRAME_MS = 1000 / 30;
const MAX_WIDTH = 2560;
const MAX_WIDTH_WEAK = 720;
/** Khung vẽ nhỏ hơn chừng này so với chỗ hiện thì nhìn mờ, thà để tranh tĩnh nằm bên dưới */
const SHARP_ENOUGH = 0.6;

const VERTEX = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = vec2(position.x * 0.5 + 0.5, 0.5 - position.y * 0.5);
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D picture;
uniform float time;
uniform float aspect;
uniform vec2 snap;
uniform int weather;
uniform vec4 areas[${MAX_REGIONS}];
uniform vec3 acts[${MAX_REGIONS}];

float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }

vec3 fall(vec2 p, float columns, float speed, float streak, float width) {
  float column = floor(p.x * columns);
  float seed = hash(column);
  float y = fract(p.y * 0.8 + seed * 7.0 - time * speed * (0.7 + seed * 0.6));
  float x = abs(fract(p.x * columns) - 0.5);
  float drop = smoothstep(streak, 0.0, abs(y - 0.5)) * smoothstep(width, 0.0, x) * step(0.45, hash(column + 3.0));
  return vec3(drop);
}

void main() {
  vec2 shift = vec2(0.0);
  float light = 0.0;
  for (int i = 0; i < ${MAX_REGIONS}; i++) {
    vec4 area = areas[i];
    vec3 act = acts[i];
    if (area.z <= 0.0) continue;
    vec2 from = uv - area.xy;
    float mask = 1.0 - smoothstep(0.45, 1.0, length(from / area.zw));
    if (mask <= 0.0) continue;
    float phase = float(i) * 1.7;
    float beat = sin(time * act.z + phase);
    float down = clamp(from.y / area.w * 0.5 + 0.5, 0.0, 1.0);
    if (act.x < 0.5) shift.x += act.y * mask * down * sin(time * act.z + phase + from.y * 14.0);
    else if (act.x < 1.5) shift.x += act.y * mask * (1.0 - down) * (beat + 0.4 * sin(time * act.z * 2.3 + from.x * 20.0));
    else if (act.x < 2.5) shift.y += (from.y - area.w) * act.y * mask * beat;
    else if (act.x < 3.5) {
      vec2 arm = vec2(from.x * aspect, from.y + area.w);
      float turn = act.y * beat * mask;
      shift += vec2(-arm.y / aspect, arm.x) * turn;
    }
    else if (act.x < 4.5) {
      float flicker = 0.55 * beat + 0.3 * sin(time * act.z * 3.7 + phase) + 0.15 * sin(time * act.z * 8.3);
      light += act.y * mask * flicker;
    }
    else if (act.x < 5.5) shift.x += act.y * mask * sin(uv.y * 160.0 + time * act.z) * (0.6 + 0.4 * sin(uv.x * 24.0 + time * act.z * 0.6));
    else shift.y += act.y * mask * beat;
  }
  if (snap.x > 0.0) shift = floor(shift / snap + 0.5) * snap;
  vec3 color = texture2D(picture, uv - shift).rgb;
  color *= 1.0 + light * smoothstep(0.05, 0.6, max(color.r, max(color.g, color.b)));

  vec2 p = snap.x > 0.0 ? floor(uv / snap) * snap : uv;
  p.x *= aspect;
  if (weather == 1) {
    for (int i = 0; i < 16; i++) {
      float n = float(i);
      vec2 home = vec2(hash(n) * aspect, 0.25 + hash(n + 40.0) * 0.7);
      vec2 at = home + vec2(sin(time * 0.23 + n * 2.1), cos(time * 0.31 + n)) * 0.07;
      float blink = pow(max(0.0, sin(time * (0.5 + hash(n + 9.0) * 0.6) + n * 1.9)), 2.0);
      float near = length(p - at);
      color += vec3(1.0, 0.82, 0.38) * blink * (smoothstep(0.004, 0.0015, near) + 0.32 * smoothstep(0.03, 0.0, near));
    }
  } else if (weather == 2) {
    vec2 slant = vec2(p.x + p.y * 0.08, p.y);
    color += vec3(0.62, 0.7, 0.95) * (0.2 * fall(slant, 90.0, 1.5, 0.05, 0.1) + 0.12 * fall(slant + 3.7, 150.0, 1.1, 0.035, 0.12));
  } else if (weather >= 3) {
    float pace = weather == 3 ? -0.012 : 0.05;
    for (int i = 0; i < 26; i++) {
      float n = float(i);
      float y = fract(hash(n + 5.0) + time * pace * (0.5 + hash(n + 11.0)));
      float x = fract(hash(n) + 0.03 * sin(time * 0.4 + n)) * aspect;
      float size = weather == 3 ? 0.0022 : 0.003 + 0.003 * hash(n + 2.0);
      float dot = smoothstep(size, size * 0.3, length(p - vec2(x, y)));
      color += (weather == 3 ? vec3(1.0, 0.84, 0.5) * 0.5 : vec3(0.85)) * dot * smoothstep(0.0, 0.1, y) * smoothstep(1.0, 0.9, y);
    }
  }
  gl_FragColor = vec4(color, 1.0);
}`;

function compile(gl: WebGLRenderingContext, scene: Scene, picture: HTMLImageElement) {
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "position");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "position"), 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  const smooth = scene.pixel ? gl.NEAREST : gl.LINEAR;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, smooth);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);

  const areas = new Float32Array(MAX_REGIONS * 4);
  const acts = new Float32Array(MAX_REGIONS * 3);
  scene.regions.slice(0, MAX_REGIONS).forEach((region, index) => {
    areas.set([region.x, region.y, region.rx, region.ry], index * 4);
    acts.set([ACTIONS[region.do], region.amount, region.speed ?? 1], index * 3);
  });
  const at = (name: string) => gl.getUniformLocation(program, name);
  const { naturalWidth: width, naturalHeight: height } = picture;
  gl.uniform4fv(at("areas"), areas);
  gl.uniform3fv(at("acts"), acts);
  gl.uniform1f(at("aspect"), width / height);
  gl.uniform2f(at("snap"), scene.pixel ? scene.pixel / width : 0, scene.pixel ? scene.pixel / height : 0);
  gl.uniform1i(at("weather"), WEATHER[scene.weather ?? "none"]);
  const time = at("time");
  return (seconds: number) => {
    gl.uniform1f(time, seconds);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/** Lớp chuyển động đặt chồng lên ảnh gốc. Không chạy được thì ảnh gốc vẫn hiện bình thường */
export function LivingLayer({ src, scene }: { src: string; scene: Scene }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  // Chỉ giữ bộ vẽ khi tranh đang ở trên màn hình, vì trình duyệt giới hạn số bộ vẽ
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !near || tooSlow()) return;
    return runEffect(() => {
      let frame = 0;
      let last = 0;
      let stopped = false;
      let gl: WebGLRenderingContext | null = null;
      const picture = new Image();
      picture.crossOrigin = "anonymous";
      const start = () => {
        if (stopped) return;
        const surface = document.createElement("canvas");
        const resize = (width: number) => {
          surface.width = canvas.width = Math.round(width);
          surface.height = canvas.height = Math.round(width * picture.naturalHeight / picture.naturalWidth);
          gl?.viewport(0, 0, surface.width, surface.height);
        };
        resize(Math.min(wanted, picture.naturalWidth));
        gl = surface.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
        const paint = canvas.getContext("2d");
        const draw = gl && compile(gl, scene, picture);
        if (!gl || !draw || !paint) return;
        gl.viewport(0, 0, surface.width, surface.height);
        let reduced = false;
        const pace = watchPace(() => {
          // Máy không theo kịp: lần đầu vẽ nhỏ lại nếu vẫn còn nét, lần sau trả về tranh tĩnh nằm bên dưới
          const smaller = surface.width * 0.7;
          if (!reduced && smaller >= shown * SHARP_ENOUGH) { reduced = true; resize(smaller); return; }
          cancelAnimationFrame(frame);
          setReady(false);
        });
        const step = (now: number) => {
          frame = requestAnimationFrame(step);
          pace(now);
          // Đang cuộn thì giữ nguyên khung vừa vẽ, nhường máy cho việc cuộn
          if (now - last < FRAME_MS - 2 || isScrolling()) return;
          last = now;
          draw(now / 1000);
          paint.drawImage(surface, 0, 0);
        };
        draw(performance.now() / 1000);
        paint.drawImage(surface, 0, 0);
        setReady(true);
        frame = requestAnimationFrame(step);
      };
      // Giải nén ảnh ở luồng khác, rồi đợi người xem dừng cuộn mới dựng bộ vẽ. Tranh tĩnh bên dưới vẫn hiện đủ
      let cancelWait = () => {};
      const load = () => picture.decode().then(() => { if (!stopped) cancelWait = afterScroll(start); }, () => {});
      const shown = canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 1.5);
      const cover = Math.max(shown, canvas.clientHeight * 1.5, 320);
      const wanted = Math.min(cover, weakDevice() ? MAX_WIDTH_WEAK : MAX_WIDTH);
      if (wanted < shown * SHARP_ENOUGH) return () => {};
      // Tranh pixel phải giữ bản gốc, thu nhỏ là vỡ ô
      picture.src = scene.pixel ? src : pictureAt(src, wanted);
      void load();
      return () => {
        stopped = true;
        cancelWait();
        cancelAnimationFrame(frame);
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        // Trả lại vùng nhớ của khung vẽ
        canvas.width = canvas.height = 0;
        setReady(false);
      };
    });
  }, [near, src, scene]);

  return <canvas ref={ref} className={`pf-living ${ready ? "is-ready" : ""}`} aria-hidden="true" />;
}
