"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import {
  useGetProfileQuery,
  useGetSkillsQuery,
  useGetExperiencesQuery
} from "@/store/queries/profile";
import { Loader2 } from "lucide-react";
import { initialAvatar, socialLinks } from "@/utils/portfolio";
import { useT } from "@/i18n";

export default function ThemeIT1ProfilePage({ userId }: { userId?: string }) {
  const t = useT();
  const params = useParams();
  const finalUserId = userId || (params?.userId as string) || "";

  // Queries
  const { data: profileData, isLoading: profileLoading } = useGetProfileQuery(finalUserId, { skip: !finalUserId });
  const { data: skills, isLoading: skillsLoading } = useGetSkillsQuery(finalUserId, { skip: !finalUserId });
  const { data: experiences, isLoading: experiencesLoading } = useGetExperiencesQuery(finalUserId, { skip: !finalUserId });

  // Console Logs State
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    `[${new Date().toLocaleTimeString("en-GB")}] Initializing secure socket layer...`,
    `[${new Date().toLocaleTimeString("en-GB")}] Establishing P2P handshake with NODE_882...`,
    `[${new Date().toLocaleTimeString("en-GB")}] Connection established. Encryption: AES-256-GCM.`,
  ]);
  const consoleEndRef = useRef<HTMLDivElement>(null);

  // Auto-generate system logs
  useEffect(() => {
    if (!profileData) return;
    
    const logsPool = [
      "Syncing telemetry data from global archives...",
      "Threat detected at port 8080. Filtering...",
      "Automatic cleanup: temporary cache purged successfully.",
      "System entropy stabilized at 0.04%.",
      "Heartbeat check: all clusters reporting OPTIMAL.",
      "Compiling resource profiles for active modules...",
      "Connection refreshed. Refresh code: SSL_OK_200."
    ];

    const interval = setInterval(() => {
      const time = new Date().toLocaleTimeString("en-GB", { hour12: false });
      const logEntry = logsPool[Math.floor(Math.random() * logsPool.length)];
      setConsoleLogs((prev) => {
        const nextLogs = [...prev, `[${time}] ${logEntry}`];
        return nextLogs.slice(-12); // Keep last 12 logs
      });
    }, 4500);

    return () => clearInterval(interval);
  }, [profileData]);

  // Scroll to bottom of console
  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [consoleLogs]);

  if (profileLoading || skillsLoading || experiencesLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#00dbe7] w-10 h-10" />
      </div>
    );
  }

  const pf = profileData as any;
  const portfolio = pf?.data ?? pf;

  // Dữ liệu mẫu chỉ dùng khi xem thử theme, không hiện trên trang của user thật
  const isDemo = !finalUserId;
  const displayName = portfolio?.username || portfolio?.user?.username || (isDemo ? "Dev Architect" : "");
  const bio = portfolio?.bio || (isDemo ? "System administrator for the CYBER-ARCHIVE decentralized database. Specialized in low-latency packet processing and cryptographic security layers." : "");
  const location = portfolio?.location || (isDemo ? "Orbit-Station / NE-1" : "");
  const email = portfolio?.email || portfolio?.user?.email || (isDemo ? "architect@cyber-archive.net" : "");
  const userAvatar = portfolio?.images_url || portfolio?.user?.images_url || (isDemo ? "https://lh3.googleusercontent.com/aida-public/AB6AXuCJuRkRrTFH2gTUC9M2F_xJ-e9nCCWzxmzmA5y9aBEaHmQalGDv3BtJsHzm67FsR84wWnvqQ-XfnKTE9fXHLFkRuZEBeUkSkNyZstgvoG5j1d_1vtiYklsgvLbg4yguQmTnVdL02W5T23NniHsJrC693uZiPdRuvFP7M2evnd8RYLPQNh5_Onvr6OnbO5mRV59JuZtzMjWGv3x0Y17cuPJKgdMlAsFmPr5glmj22GxhNHFazFlrdDafvKaM9CtFc-Sz1rFcZGNnoA" : initialAvatar(displayName));

  const uptime = "144:12:05"; // fallback

  const skillsList = skills && skills.length > 0 
    ? skills.map(s => s.name)
    : !isDemo ? [] : ["React", "Next.js", "Rust", "Go", "Kubernetes", "Tailwind", "Docker"];

  // CPU & Memory Calculation (mock but tied dynamically to skills amount)
  const cpuLoad = Math.min(45 + (skills?.length || 5) * 4, 98);
  const memoryUsage = Math.min(30 + (experiences?.length || 3) * 5, 92);

  // Map experiences to activity stream
  const mappedActivities = experiences && experiences.length > 0
    ? experiences.map((exp, idx) => {
        const timeOffset = ["09:12:44", "08:55:01", "07:30:12", "06:14:02"][idx % 4];
        return {
          title: t("{} tại {}", exp.position, exp.company_name),
          meta: `${timeOffset} // root/${exp.company_name.toLowerCase().replace(/\s+/g, "-")}`,
          status: idx % 2 === 0 ? "SUCCESS" : "STABLE",
          statusColor: idx % 2 === 0 ? "text-[#72ff70]" : "text-[#dfb7ff]",
          glow: idx % 2 === 0 ? "glow-green" : "glow-cyan",
          dotColor: idx % 2 === 0 ? "bg-[#00e639]" : "bg-[#00dbe7]"
        };
      })
    : !isDemo ? [] : [
        { title: "feat: update kernel monitoring module", meta: "09:12:44 // root/system-core", status: "SUCCESS", statusColor: "text-tertiary-fixed-dim", glow: "glow-green", dotColor: "bg-tertiary-fixed-dim" },
        { title: "fix: memory leak in socket connection pool", meta: "08:55:01 // root/network-bridge", status: "FAILED", statusColor: "text-error", glow: "glow-red", dotColor: "bg-error" },
        { title: "docs: update api_v2 documentation", meta: "07:30:12 // root/api-main", status: "SUCCESS", statusColor: "text-tertiary-fixed-dim", glow: "glow-green", dotColor: "bg-tertiary-fixed-dim" }
      ];

  return (
    <div className="flex-grow flex flex-col relative">
      {/* TopNavBar */}
      <header className="flex justify-between items-center px-lg w-full h-16 border-b border-[#00dbe7]/20 bg-[#131318]/60 backdrop-blur-md sticky top-0 z-40">
        <div className="font-['JetBrains_Mono'] text-lg font-bold text-[#e1fdff] flex items-center gap-sm">
          <span className="material-symbols-outlined text-[#e1fdff] text-xl animate-pulse">settings_input_component</span>
          <span>SYSTEM MONITOR</span>
        </div>
        <div className="flex items-center gap-lg">
          <div className="hidden md:flex gap-md items-center bg-[#1f1f25] px-md py-xs rounded border border-[#00dbe7]/20">
            <span className="material-symbols-outlined text-[#00dbe7] text-sm animate-pulse" style={{ fontVariationSettings: "'FILL' 1" }}>sensors</span>
            <span className="font-['JetBrains_Mono'] text-xs text-[#b9cacb]">UPTIME: {uptime}</span>
          </div>
          <div className="flex items-center gap-md text-[#b9cacb]">
            <span className="material-symbols-outlined hover:text-[#00dbe7] cursor-pointer">network_check</span>
            <span className="material-symbols-outlined hover:text-[#00dbe7] cursor-pointer">memory</span>
          </div>
        </div>
      </header>

      {/* Main Stats Area */}
      <div className="p-lg grid grid-cols-12 gap-lg max-w-[1280px] mx-auto w-full flex-grow">
        
        {/* Left Column (Gauges & Activity) */}
        <div className="col-span-12 lg:col-span-7 space-y-lg">
          {/* Performance Gauges Card */}
          <section className="glass-panel rounded-xl overflow-hidden shadow-2xl relative">
            <div className="terminal-header px-md py-sm flex justify-between items-center">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#ffb4ab]/40"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-[#dfb7ff]/40"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-[#00e639]/40"></div>
              </div>
              <span className="font-['JetBrains_Mono'] text-xs text-[#e1fdff]/60">CORE_PERFORMANCE_METRICS.EXE</span>
            </div>
            
            <div className="p-xl flex flex-col sm:flex-row items-center justify-around gap-xl relative">
              <div className="scanline"></div>
              
              {/* CPU load circle */}
              <div className="relative w-40 h-40 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90">
                  <circle className="text-[#2a292f]" cx="80" cy="80" fill="transparent" r="68" stroke="currentColor" strokeWidth="6"></circle>
                  <circle className="text-[#00dbe7] drop-shadow-[0_0_8px_rgba(0,219,231,0.8)] transition-all duration-1000" cx="80" cy="80" fill="transparent" r="68" stroke="currentColor" strokeDasharray="427" strokeDashoffset={427 - (427 * cpuLoad) / 100} strokeWidth="6" strokeLinecap="round"></circle>
                </svg>
                <div className="absolute text-center">
                  <div className="font-['JetBrains_Mono'] text-3xl font-bold text-[#00dbe7]">{cpuLoad}%</div>
                  <div className="font-['JetBrains_Mono'] text-[10px] text-[#b9cacb] uppercase tracking-wider mt-0.5">CPU LOAD</div>
                </div>
              </div>

              {/* Memory load circle */}
              <div className="relative w-40 h-40 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90">
                  <circle className="text-[#2a292f]" cx="80" cy="80" fill="transparent" r="68" stroke="currentColor" strokeWidth="6"></circle>
                  <circle className="text-[#00e639] drop-shadow-[0_0_8px_rgba(0,230,57,0.8)] transition-all duration-1000" cx="80" cy="80" fill="transparent" r="68" stroke="currentColor" strokeDasharray="427" strokeDashoffset={427 - (427 * memoryUsage) / 100} strokeWidth="6" strokeLinecap="round"></circle>
                </svg>
                <div className="absolute text-center">
                  <div className="font-['JetBrains_Mono'] text-3xl font-bold text-[#00e639]">{memoryUsage}%</div>
                  <div className="font-['JetBrains_Mono'] text-[10px] text-[#b9cacb] uppercase tracking-wider mt-0.5">MEMORY</div>
                </div>
              </div>
            </div>
          </section>

          {/* Repository Activity Log */}
          <section className="glass-panel rounded-xl overflow-hidden">
            <div className="terminal-header px-md py-sm flex items-center gap-sm">
              <span className="material-symbols-outlined text-[#e1fdff] text-sm">history</span>
              <span className="font-['JetBrains_Mono'] text-xs text-[#e1fdff]/60">REPOSITORY_ACTIVITY_STREAM</span>
            </div>
            <div className="p-md space-y-md">
              {mappedActivities.map((act, i) => (
                <div key={i} className="flex items-center justify-between p-sm border-b border-[#e1fdff]/5 hover:bg-[#e1fdff]/5 transition-colors">
                  <div className="flex items-center gap-md">
                    <div className={`w-2 h-2 rounded-full ${act.dotColor} ${act.glow}`}></div>
                    <div>
                      <div className="font-['JetBrains_Mono'] text-xs font-semibold text-[#e4e1e9]">{act.title}</div>
                      <div className="font-['JetBrains_Mono'] text-[10px] text-[#b9cacb] mt-0.5">{act.meta}</div>
                    </div>
                  </div>
                  <span className={`${act.statusColor} font-['JetBrains_Mono'] text-[11px] font-bold`}>{act.status}</span>
                </div>
              ))}
              {mappedActivities.length === 0 && (
                <p className="text-center py-4 font-['JetBrains_Mono'] text-xs text-[#b9cacb]">{t("Chưa ghi nhận hoạt động nào.")}</p>
              )}
            </div>
          </section>
        </div>

        {/* Right Column (Bio & Skills Tech Cluster) */}
        <div className="col-span-12 lg:col-span-5 space-y-lg">
          {/* Identity Info Panel */}
          <section className="glass-panel rounded-xl p-lg relative overflow-hidden">
            <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-[#00dbe7] rounded-full animate-ping" />
            <div className="flex items-center gap-4 border-b border-[#e1fdff]/10 pb-4 mb-4">
              <div className="w-14 h-14 rounded-full overflow-hidden border border-[#00dbe7]/40 p-0.5 shrink-0 shadow-md">
                <img src={userAvatar} alt={displayName} className="w-full h-full object-cover rounded-full" />
              </div>
              <div className="min-w-0">
                <h2 className="font-['JetBrains_Mono'] text-lg font-bold text-[#e1fdff] truncate">{displayName}</h2>
                <p className="font-['JetBrains_Mono'] text-[10px] text-[#00dbe7] font-semibold tracking-wider mt-0.5 uppercase">{location}</p>
              </div>
            </div>
            {portfolio?.title && (
              <p className="font-['JetBrains_Mono'] text-xs text-[#00e639] font-semibold mb-3">{portfolio.title}</p>
            )}
            {bio && (
              <p className="font-['Inter'] text-sm leading-relaxed text-[#b9cacb] italic">
                "{bio}"
              </p>
            )}
            <div className="mt-4 pt-4 border-t border-[#e1fdff]/10 font-['JetBrains_Mono'] text-xs text-[#b9cacb] space-y-2">
              {email && <div className="flex items-center gap-2"><span className="material-symbols-outlined text-sm text-[#00dbe7]">mail</span> {email}</div>}
              {socialLinks(portfolio).map((link) => (
                <div key={link.label} className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-[#00dbe7]">link</span>
                  <a href={link.href} target="_blank" rel="noopener noreferrer" className="hover:text-[#00dbe7] hover:underline">{link.label}</a>
                </div>
              ))}
            </div>
          </section>

          {/* Active Tech Stack Cluster */}
          <section className="glass-panel rounded-xl overflow-hidden">
            <div className="terminal-header px-md py-sm">
              <span className="font-['JetBrains_Mono'] text-xs text-[#e1fdff]/60">ACTIVE_TECH_STACK_CLUSTER</span>
            </div>
            <div className="p-lg flex flex-wrap gap-sm">
              {skillsList.map((skill, index) => {
                const borderColors = ["border-[#00dbe7] text-[#00dbe7]", "border-[#00e639] text-[#00e639]", "border-[#dfb7ff] text-[#dfb7ff]"];
                const shadows = ["shadow-[0_0_8px_rgba(0,219,231,0.2)]", "shadow-[0_0_8px_rgba(0,230,57,0.2)]", "shadow-[0_0_8px_rgba(223,183,255,0.2)]"];
                const colorIdx = index % 3;

                return (
                  <span
                    key={skill}
                    className={`px-md py-sm bg-[#2a292f]/40 border ${borderColors[colorIdx]} ${shadows[colorIdx]} font-['JetBrains_Mono'] text-xs font-semibold rounded hover:scale-105 transition-transform`}
                  >
                    {skill}
                  </span>
                );
              })}
              {skillsList.length === 0 && (
                <p className="font-['JetBrains_Mono'] text-xs text-[#b9cacb]">{t("Chưa có kỹ năng nào.")}</p>
              )}
            </div>
          </section>

          {/* Emissive visual stream */}
          <section className="glass-panel rounded-xl overflow-hidden h-48 relative shadow-lg">
            <img alt="Data Streams" className="w-full h-full object-cover opacity-60 grayscale hover:grayscale-0 transition-all duration-700" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDvYRhf8y8JCVLfIrdwDBpiT9Q1KYBeR2jTCEKQSBp_8u6O00IwqP0EYXfZNlZgUAZBcXWsNFiinUqJKNRdJkPIUQDwOXBNVAt4ZxAc4WQKsHwfF6YVioUCLV39gkeKpTpAm7ys65wwy7BgpZwp4akVmpEcRAyeWpF5ogW0Bz5UDgREvWOTXjWnRGia3UqtB3iEB_J-f_xF2dtbIdkj0AzeuaJoKOKsehRNMnjSImRmvWp4kZInN5r1Tbel9aiUj6BNUTrbCC10EQ"/>
            <div className="absolute inset-0 bg-gradient-to-t from-[#131318] to-transparent pointer-events-none"></div>
            <div className="absolute bottom-md left-md">
              <span className="font-['JetBrains_Mono'] text-[10px] bg-[#e1fdff]/20 text-[#e1fdff] px-sm py-xs font-bold rounded">STREAM_ID: ALPHA_7</span>
            </div>
          </section>
        </div>

        {/* Live Debug Console Log (Bottom) */}
        <div className="col-span-12">
          <section className="glass-panel rounded-xl overflow-hidden h-48 flex flex-col shadow-inner">
            <div className="terminal-header px-md py-sm flex justify-between items-center">
              <div className="flex items-center gap-sm">
                <span className="material-symbols-outlined text-[#00e639] text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>terminal</span>
                <span className="font-['JetBrains_Mono'] text-xs text-[#00e639] font-bold">SYSTEM_LOG_CONSOLE</span>
              </div>
              <div className="flex gap-md font-['JetBrains_Mono'] text-[10px] text-[#b9cacb]">
                <span>AUTO_SCROLL: ON</span>
                <span className="material-symbols-outlined text-sm text-[#b9cacb] cursor-pointer">unfold_more</span>
              </div>
            </div>
            <div className="p-md font-['JetBrains_Mono'] text-xs text-[#00e639] overflow-y-auto space-y-1 matrix-text flex-1">
              {consoleLogs.map((log, idx) => (
                <div key={idx}>{log}</div>
              ))}
              <div ref={consoleEndRef} />
            </div>
          </section>
        </div>

      </div>

      {/* Cyberpunk Footer */}
      <footer className="flex justify-between items-center px-lg py-sm w-full mt-auto border-t border-[#e4ffdb]/20 bg-[#0e0e13] font-['JetBrains_Mono'] text-xs text-[#b9cacb]">
        <div className="text-[#00e639] font-semibold">
          © 2026 CYBER-ARCHIVE // DATA_STREAM_ACTIVE
        </div>
        <div className="hidden sm:flex gap-lg text-[#00530e]">
          <span className="hover:text-[#e4ffdb] cursor-pointer transition-colors">PACKET_LOGS</span>
          <span>LATENCY: 24MS</span>
          <span className="font-bold text-[#e4ffdb]">ENCRYPTION: AES-256</span>
        </div>
      </footer>

    </div>
  );
}
