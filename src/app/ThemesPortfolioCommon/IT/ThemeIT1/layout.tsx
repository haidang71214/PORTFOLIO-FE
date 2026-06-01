"use client";

import React, { Suspense, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useSearchParams, usePathname } from "next/navigation";
import { Loader2 } from "lucide-react";

function ThemeIT1Nav({ userId }: { userId: string }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const themeId = searchParams.get("themeId") || "";

  return (
    <>
      {/* SideNavBar for Desktop */}
      <aside className="hidden md:flex flex-col h-full py-lg px-md h-screen w-64 border-r border-[#00dbe7]/20 bg-[#131318]/60 backdrop-blur-xl shadow-[0_0_15px_rgba(0,219,231,0.1)] z-50 fixed top-0 left-0">
        <div className="mb-xl px-sm">
          <div className="font-['JetBrains_Mono'] text-xl font-bold text-[#e1fdff] drop-shadow-[0_0_15px_rgba(0,219,231,0.4)] tracking-tighter">
            CYBER-ARCHIVE
          </div>
          <div className="font-['JetBrains_Mono'] text-xs text-[#e1fdff]/60 mt-xs font-semibold">
            ID: DEV-{userId.substring(0, 5).toUpperCase()}
          </div>
        </div>

        <nav className="flex-grow space-y-sm">
          {[
            { label: "Terminal", icon: "terminal", path: "" },
            { label: "Settings", icon: "settings", path: "/settings" }
          ].map((item) => {
            const active = item.path === ""
              ? pathname === `/portfolio/${userId}`
              : pathname === `/portfolio/${userId}${item.path}`;

            return (
              <Link
                key={item.label}
                href={`/portfolio/${userId}${item.path}${themeId ? `?themeId=${themeId}` : ""}`}
                className={`font-['JetBrains_Mono'] text-xs flex items-center gap-md px-md py-sm cursor-pointer transition-all active:scale-95 duration-150 rounded ${
                  active
                    ? "text-[#e1fdff] bg-[#e1fdff]/10 border-r-2 border-[#00dbe7] shadow-[0_0_10px_rgba(0,219,231,0.3)] font-bold"
                    : "text-[#b9cacb] hover:text-[#e1fdff]/80 hover:bg-[#35343a]/40 hover:shadow-[0_0_8px_rgba(0,219,231,0.2)]"
                }`}
              >
                <span className="material-symbols-outlined text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {themeId && (
          <Link
            href="/manager/portfolio"
            className="bg-[#00dbe7]/10 border border-[#00dbe7]/30 text-[#00dbe7] font-['JetBrains_Mono'] text-xs text-center py-2 rounded-lg mb-xl hover:bg-[#00dbe7]/20 transition-all flex items-center justify-center gap-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            Back to Manager
          </Link>
        )}

        <div className="space-y-sm mt-auto pt-lg border-t border-[#e1fdff]/10">
          <div className="font-['JetBrains_Mono'] text-xs text-[#b9cacb] flex items-center gap-md px-md py-sm">
            <span className="material-symbols-outlined text-lg">network_check</span>
            <span>LATENCY: 24MS</span>
          </div>
          <div className="font-['JetBrains_Mono'] text-xs text-[#b9cacb] flex items-center gap-md px-md py-sm">
            <span className="material-symbols-outlined text-lg">lock</span>
            <span className="font-bold text-[#72ff70]">AES-256</span>
          </div>
        </div>
      </aside>

      {/* TopNavBar for Mobile */}
      <header className="md:hidden flex justify-between items-center px-lg w-full h-16 border-b border-[#00dbe7]/20 bg-[#131318]/60 backdrop-blur-md fixed top-0 left-0 right-0 z-50">
        <div className="font-['JetBrains_Mono'] text-base font-bold text-[#e1fdff] flex items-center gap-xs">
          <span className="material-symbols-outlined text-lg">settings_input_component</span>
          <span>CYBER-CORE</span>
        </div>
        <div className="flex items-center gap-md">
          {[
            { icon: "terminal", path: "" },
            { icon: "settings", path: "/settings" }
          ].map((item) => {
            const active = item.path === ""
              ? pathname === `/portfolio/${userId}`
              : pathname === `/portfolio/${userId}${item.path}`;

            return (
              <Link
                key={item.icon}
                href={`/portfolio/${userId}${item.path}${themeId ? `?themeId=${themeId}` : ""}`}
                className={`p-2 rounded transition-all ${
                  active ? "text-[#00dbe7]" : "text-[#b9cacb] hover:text-[#00dbe7]"
                }`}
              >
                <span className="material-symbols-outlined text-lg">{item.icon}</span>
              </Link>
            );
          })}
        </div>
      </header>
    </>
  );
}

export default function ThemeIT1Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const userId = (params?.userId as string) || "";
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Particles Background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let particles: any[] = [];
    let animationFrameId: number;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    class Particle {
      x!: number;
      y!: number;
      size!: number;
      speedX!: number;
      speedY!: number;
      opacity!: number;

      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * canvas!.width;
        this.y = Math.random() * canvas!.height;
        this.size = Math.random() * 1.5;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;
        this.opacity = Math.random() * 0.5 + 0.1;
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x < 0 || this.x > canvas!.width || this.y < 0 || this.y > canvas!.height) {
          this.reset();
        }
      }
      draw() {
        ctx!.fillStyle = `rgba(0, 219, 231, ${this.opacity})`;
        ctx!.beginPath();
        ctx!.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    const init = () => {
      resize();
      particles = [];
      for (let i = 0; i < 60; i++) {
        particles.push(new Particle());
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.update();
        p.draw();
      });
      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener("resize", resize);
    init();
    animate();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <>
      {/* Styles & Fonts */}
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap"
        rel="stylesheet"
      />
      <link
        href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
        rel="stylesheet"
      />

      <style>{`
        .glass-panel {
          background: rgba(20, 20, 30, 0.6);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(0, 219, 231, 0.2);
        }
        .terminal-header {
          border-bottom: 1px solid rgba(0, 219, 231, 0.2);
          background: rgba(0, 219, 231, 0.05);
        }
        .glow-cyan { box-shadow: 0 0 15px rgba(0, 219, 231, 0.3); }
        .glow-green { box-shadow: 0 0 10px rgba(0, 230, 57, 0.3); }
        .glow-red { box-shadow: 0 0 10px rgba(255, 180, 171, 0.3); }
        
        @keyframes scanline {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
        .scanline {
          position: absolute;
          width: 100%;
          height: 2px;
          background: rgba(0, 219, 231, 0.1);
          animation: scanline 8s linear infinite;
          pointer-events: none;
        }
        .matrix-text {
          text-shadow: 0 0 5px rgba(0, 230, 57, 0.8);
        }
        .circuit-bg {
          background-image: radial-gradient(circle, rgba(0, 219, 231, 0.04) 1px, transparent 1px);
          background-size: 32px 32px;
        }
      `}</style>

      {/* Cyberpunk Particles Background */}
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0 opacity-40 bg-[#0a0a0f]" />

      <div className="relative z-10 flex min-h-screen circuit-bg text-[#e4e1e9]">
        {/* Navigation resolver with Suspense */}
        <Suspense fallback={
          <div className="fixed top-0 left-0 bottom-0 w-64 bg-[#131318] border-r border-[#00dbe7]/20 flex items-center justify-center z-50">
            <Loader2 className="animate-spin text-[#00dbe7] w-6 h-6" />
          </div>
        }>
          <ThemeIT1Nav userId={userId} />
        </Suspense>

        {/* Content Panel — offset on md+ */}
        <main className="flex-grow flex flex-col md:ml-64 min-h-screen pt-16 md:pt-0 overflow-y-auto">
          {children}
        </main>
      </div>
    </>
  );
}
