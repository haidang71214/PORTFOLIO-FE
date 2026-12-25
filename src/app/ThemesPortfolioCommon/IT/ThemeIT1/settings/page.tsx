"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { useGetProfileQuery, useGetSkillsQuery } from "@/store/queries/profile";
import { Loader2, AlertTriangle, Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { initialAvatar } from "@/utils/portfolio";
import { useT } from "@/i18n";

export default function ThemeIT1SettingsPage() {
  const t = useT();
  const params = useParams();
  const finalUserId = (params?.userId as string) || "";

  // Queries
  const { data: profileData, isLoading: profileLoading } = useGetProfileQuery(finalUserId, { skip: !finalUserId });
  const { data: skills, isLoading: skillsLoading } = useGetSkillsQuery(finalUserId, { skip: !finalUserId });

  // Toggles State
  const [toggles, setToggles] = useState({
    neural: true,
    darkMatter: false,
    autoPilot: true
  });

  // Active Sessions Table State
  const [sessions, setSessions] = useState([
    { ip: "192.168.1.104", device: "NEURAL-LINK-7", duration: "14:22:01", status: "STABLE", statusColor: "text-[#00e639]" },
    { ip: "45.2.190.11", device: "WORKSTATION-A", duration: "02:11:45", status: "STABLE", statusColor: "text-[#00e639]" },
    { ip: "127.0.0.1", device: "TERMINAL-EXE", duration: "00:45:12", status: "PENDING", statusColor: "text-[#dfb7ff]" }
  ]);

  if (profileLoading || skillsLoading) {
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
  const userAvatar = portfolio?.images_url || portfolio?.user?.images_url || (isDemo ? "https://lh3.googleusercontent.com/aida-public/AB6AXuByrgvYTsOYWSgBwG91RrSp-NzpAsksaj9-3Cav-m4uHxAVjsBCWUE4GDAY1RPLhPKssJLJvnIwXxYmMqOylZI51rTSjJPEB_9Uv0RFJpdMNtPNC6XnFAfWtWnq7e7BBeQvbQeB--r4oNEq0KRFzOoJlRfsuTuKuR9AteC_cvJbDFGA0bU9ucKYF0-10-F4UZDqmFcVG4CrY4I2YcwnS3maFn-slvTRWWyu6usd6nODF8XX2q-8_WAgGogB8uPPfvdT93XbcOxNGQ" : initialAvatar(displayName));

  const skillTags = skills && skills.length > 0
    ? skills.slice(0, 3).map(s => s.name.toUpperCase().replace(/\./g, "_"))
    : !isDemo ? [] : ["PYTHON_CORE", "NEURAL_NETS", "SYS_ADMIN"];

  const handleCopyApiKey = () => {
    const key = `CA-${finalUserId.substring(0, 8).toUpperCase()}-XK92-0012`;
    navigator.clipboard.writeText(key);
    toast.success("API Key copied to clipboard!");
  };

  const handleRemoveSession = (ip: string) => {
    setSessions(prev => prev.filter(s => s.ip !== ip));
    toast.success(`Session terminated for node: ${ip}`);
  };

  return (
    <div className="flex-grow flex flex-col relative bg-[#0a0a0f] text-[#e4e1e9]">
      
      {/* TopNavBar */}
      <header className="flex justify-between items-center px-lg w-full h-16 border-b border-[#00dbe7]/20 bg-[#131318]/60 backdrop-blur-md sticky top-0 z-40">
        <div className="font-['JetBrains_Mono'] text-lg font-bold text-[#e1fdff] flex items-center gap-sm">
          <span className="material-symbols-outlined text-[#00dbe7] text-xl animate-pulse">settings</span>
          <span>DEVELOPER SETTINGS</span>
        </div>
        <div className="flex items-center gap-lg">
          <div className="hidden md:flex gap-md items-center bg-[#1f1f25] px-md py-xs rounded border border-[#00dbe7]/20">
            <span className="material-symbols-outlined text-[#00dbe7] text-sm animate-pulse" style={{ fontVariationSettings: "'FILL' 1" }}>sensors</span>
            <span className="font-['JetBrains_Mono'] text-xs text-[#b9cacb] uppercase">Uptime: 144:12:05</span>
          </div>
          <div className="w-8 h-8 rounded-full overflow-hidden border border-[#00dbe7]/40 p-0.5">
            <img src={userAvatar} alt={displayName} className="w-full h-full object-cover rounded-full" />
          </div>
        </div>
      </header>

      {/* Main Settings Grid */}
      <div className="max-w-[1280px] mx-auto w-full p-lg lg:p-xl space-y-xl flex-grow">
        
        {/* Profile Header Card */}
        <section className="glass-panel rounded-xl overflow-hidden shadow-2xl relative">
          <div className="terminal-header px-lg py-sm flex items-center justify-between">
            <div className="flex gap-xs">
              <div className="w-2.5 h-2.5 rounded-full bg-[#ffb4ab]/60"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-[#00e639]/60"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-[#00dbe7]/60"></div>
            </div>
            <span className="font-['JetBrains_Mono'] text-xs opacity-50 uppercase tracking-widest text-[#e1fdff]/60">Profile_Header.v2</span>
          </div>

          <div className="p-lg flex flex-col md:flex-row items-center gap-xl">
            <div className="relative group shrink-0">
              <div className="absolute inset-0 bg-[#00dbe7]/20 rounded-full blur-xl group-hover:bg-[#00dbe7]/40 transition-all"></div>
              <div className="relative w-28 h-28 rounded-full border-2 border-[#00dbe7] glow-cyan p-1 bg-[#131318]">
                <img src={userAvatar} alt={displayName} className="w-full h-full rounded-full object-cover" />
              </div>
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#131318] border border-[#00dbe7] px-3 py-0.5 rounded-full z-10 shadow">
                <span className="font-['JetBrains_Mono'] text-[9px] text-[#00dbe7] animate-pulse uppercase font-bold tracking-wider">Online</span>
              </div>
            </div>

            <div className="text-center md:text-left space-y-sm">
              <h2 className="font-['JetBrains_Mono'] text-2xl font-bold text-[#e1fdff]">{displayName}</h2>
              <div className="flex flex-wrap justify-center md:justify-start gap-sm">
                {skillTags.map((tag, i) => (
                  <span key={tag + i} className="px-3 py-1 bg-[#00e639]/10 border border-[#00e639]/30 text-[#00e639] font-['JetBrains_Mono'] text-[11px] rounded">
                    {tag}
                  </span>
                ))}
              </div>
              <p className="font-['Inter'] text-sm text-[#b9cacb] max-w-xl leading-relaxed">
                {bio}
              </p>
            </div>
          </div>
        </section>

        {/* Credentials and experimental options */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg">
          
          {/* Credentials Column */}
          <div className="lg:col-span-8 space-y-lg">
            <section className="glass-panel rounded-lg p-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 p-lg opacity-10 pointer-events-none text-[#e1fdff]">
                <span className="material-symbols-outlined text-[100px]">key</span>
              </div>
              <h3 className="font-['JetBrains_Mono'] text-lg font-bold text-[#e1fdff] mb-lg flex items-center gap-md">
                <span className="material-symbols-outlined text-xl text-[#00dbe7]">security</span>
                Access Credentials
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-xl">
                <div className="space-y-sm">
                  <label className="font-['JetBrains_Mono'] text-xs font-semibold text-[#00dbe7]/70 uppercase">API Key Identifier</label>
                  <div className="relative group flex items-center border-b border-[#00dbe7]/20 focus-within:border-[#00dbe7] transition-all">
                    <input
                      className="w-full bg-transparent py-2 text-[#00dbe7] font-['JetBrains_Mono'] text-xs pr-10 border-none focus:ring-0 focus:outline-none"
                      readOnly
                      type="text"
                      value={`CA-${finalUserId.substring(0, 8).toUpperCase()}-XK92-0012`}
                    />
                    <button onClick={handleCopyApiKey} className="absolute right-2 text-[#b9cacb] hover:text-[#00dbe7] p-1 cursor-pointer">
                      <span className="material-symbols-outlined text-base">content_copy</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-sm">
                  <label className="font-['JetBrains_Mono'] text-xs font-semibold text-[#00dbe7]/70 uppercase">Secret Token</label>
                  <div className="relative group flex items-center border-b border-[#00dbe7]/20 focus-within:border-[#00dbe7] transition-all">
                    <input
                      className="w-full bg-transparent py-2 text-[#00dbe7] font-['JetBrains_Mono'] text-xs pr-10 border-none focus:ring-0 focus:outline-none"
                      readOnly
                      type="password"
                      value="************************"
                    />
                    <span className="material-symbols-outlined absolute right-2 text-[#b9cacb] hover:text-[#00dbe7] cursor-pointer text-base">visibility</span>
                  </div>
                </div>

                <div className="space-y-sm">
                  <label className="font-['JetBrains_Mono'] text-xs font-semibold text-[#00dbe7]/70 uppercase">Primary Language</label>
                  <select className="w-full bg-[#1b1b20] border-b border-[#00dbe7]/20 focus:border-[#00dbe7] py-2 text-[#00dbe7] font-['JetBrains_Mono'] text-xs focus:ring-0 outline-none appearance-none px-2 rounded">
                    <option>TypeScript / Node.js</option>
                    <option>Rust / WASM</option>
                    <option>Go / Cloud Infrastructure</option>
                    <option>Python / AI Engineering</option>
                  </select>
                </div>

                <div className="space-y-sm">
                  <label className="font-['JetBrains_Mono'] text-xs font-semibold text-[#00dbe7]/70 uppercase">Server Region</label>
                  <select className="w-full bg-[#1b1b20] border-b border-[#00dbe7]/20 focus:border-[#00dbe7] py-2 text-[#00dbe7] font-['JetBrains_Mono'] text-xs focus:ring-0 outline-none appearance-none px-2 rounded">
                    <option>{location}</option>
                    <option>Deep-Sea / Atlantic-7</option>
                    <option>Underground / Eurasia-4</option>
                  </select>
                </div>
              </div>

              <div className="mt-xl flex justify-end">
                <button
                  onClick={() => toast.success("Configuration updated successfully!")}
                  className="bg-[#00dbe7] text-[#00363a] font-['JetBrains_Mono'] text-xs font-bold px-lg py-sm rounded hover:shadow-[0_0_15px_rgba(0,219,231,0.5)] transition-all uppercase tracking-widest active:scale-95 cursor-pointer"
                >
                  Update_Config
                </button>
              </div>
            </section>

            {/* Active Sessions */}
            <section className="glass-panel rounded-lg overflow-hidden">
              <div className="terminal-header px-lg py-sm">
                <h3 className="font-['JetBrains_Mono'] text-xs text-[#00dbe7] uppercase flex items-center gap-sm font-bold">
                  <span className="material-symbols-outlined text-sm">history</span>
                  Active Sessions
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left font-['JetBrains_Mono'] text-xs">
                  <thead className="border-b border-[#00dbe7]/10 text-[#b9cacb] uppercase">
                    <tr>
                      <th className="px-lg py-md">Node_IP</th>
                      <th className="px-lg py-md">Device_ID</th>
                      <th className="px-lg py-md">Duration</th>
                      <th className="px-lg py-md">Status</th>
                      <th className="px-lg py-md"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#00dbe7]/5">
                    {sessions.map((sess) => (
                      <tr key={sess.ip} className="hover:bg-[#00dbe7]/5 transition-colors group">
                        <td className="px-lg py-md text-[#00dbe7]">{sess.ip}</td>
                        <td className="px-lg py-md text-[#e4e1e9]">{sess.device}</td>
                        <td className="px-lg py-md text-[#b9cacb]">{sess.duration}</td>
                        <td className="px-lg py-md"><span className={`${sess.statusColor} font-bold`}>{sess.status}</span></td>
                        <td className="px-lg py-md text-right">
                          <button
                            onClick={() => handleRemoveSession(sess.ip)}
                            className="text-[#b9cacb] hover:text-[#ffb4ab] opacity-0 group-hover:opacity-100 transition-all p-1 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-base">close</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                    {sessions.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-6 text-zinc-500">{t("Không có session hoạt động nào.")}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Experimental Column */}
          <div className="lg:col-span-4 space-y-lg">
            <section className="glass-panel rounded-lg p-lg h-full">
              <h3 className="font-['JetBrains_Mono'] text-lg font-bold text-[#00dbe7] mb-xl flex items-center gap-md">
                <span className="material-symbols-outlined text-xl text-[#00dbe7]">experiment</span>
                Experimental
              </h3>

              <div className="space-y-xl">
                {[
                  { key: "neural", title: "Neural Interface", desc: "Enable direct brain-machine linkage." },
                  { key: "darkMatter", title: "Dark-Matter Storage", desc: "Compression via quantum singularity." },
                  { key: "autoPilot", title: "Auto-Pilot Deploy", desc: "AI-driven infrastructure scaling." }
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between group">
                    <div className="space-y-1 pr-2">
                      <h4 className="font-['JetBrains_Mono'] text-xs font-bold text-[#e1fdff] group-hover:text-[#00dbe7] transition-all">{item.title}</h4>
                      <p className="font-['Inter'] text-[11px] text-[#b9cacb] opacity-60 leading-normal">{item.desc}</p>
                    </div>
                    
                    {/* Styled Switch Toggle */}
                    <div className="relative inline-block w-12 align-middle select-none shrink-0">
                      <input
                        type="checkbox"
                        checked={(toggles as any)[item.key]}
                        onChange={(e) => {
                          const val = e.target.checked;
                          setToggles(prev => ({ ...prev, [item.key]: val }));
                          toast.info(`${item.title}: ${val ? "ENABLED" : "DISABLED"}`);
                        }}
                        className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-[#35343a] border-4 border-[#131318] appearance-none cursor-pointer transition-transform duration-200 ease-in-out z-10 checked:translate-x-6 checked:bg-[#00dbe7]"
                        id={`toggle-${item.key}`}
                      />
                      <label
                        className="toggle-label block overflow-hidden h-6 rounded-full bg-[#1f1f25] cursor-pointer transition-colors duration-200"
                        htmlFor={`toggle-${item.key}`}
                      />
                    </div>
                  </div>
                ))}

                <div className="pt-lg">
                  <div className="p-md bg-[#ffb4ab]/10 border border-[#ffb4ab]/30 rounded text-[#ffb4ab] flex gap-md">
                    <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                    <div>
                      <p className="font-['JetBrains_Mono'] text-xs font-bold uppercase">Warning</p>
                      <p className="font-['Inter'] text-[11px] opacity-80 leading-normal mt-1">
                        Experimental features may cause temporal instability or structural data loss. Use with caution.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

        </div>

      </div>

      {/* Footer */}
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
