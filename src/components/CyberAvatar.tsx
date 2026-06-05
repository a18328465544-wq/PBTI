/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { PERSONALITIES } from "../data";

interface CyberAvatarProps {
  code: string; // e.g. "PREF", "BSEE"
  weights?: any;
  size?: "sm" | "md" | "lg";
  poseOverride?: "pray" | "finance" | "wavyheart" | "overclock" | "cardboard" | "crossing";
  customQuote?: string;
}

export default function CyberAvatar({ code, weights, size = "md", poseOverride, customQuote }: CyberAvatarProps) {
  // Retrieve personality metadata for dynamic tags & styling
  const config = PERSONALITIES[code] || PERSONALITIES["BSEF"];
  const nameLabel = config.name.split(" · ")[1] || config.name;

  // Dynamically calculate font density to prevent long MBTI descriptive titles from overlapping columns/characters
  const nameLength = nameLabel.length;
  const nameFontSize = Math.min(26, Math.max(13, Math.floor(210 / nameLength)));

  // Funny customized sarcastic dialogue text matching individual personality codes
  const funnyQuotes: Record<string, string> = {
    PREF: "只要灯泡闪得够快，我的悲伤就追不上我！",
    PRDF: "贵不是显卡的问题，是我交的信仰税还不够！",
    PSEE: "双路至强一开，今晚小区变压器跟我一起飞！",
    PREM: "不涂液金，不怒超 5.5G 算什么极客？",
    BSEF: "再省一个风扇钱，我就是性价比理财大师！",
    BSEE: "鞋盒能装，为什么要有机箱？白嫖最香！",
    BSEM: "心中无尘自然凉，0 分贝是我最后的倔强。",
    BREM: "拼多多百亿补贴的这几分钱，是我骄傲资本！",
    PSDF: "多跑一轮跑分，明天上班老板就能多买套房！",
    PSEF: "听到一丝风扇声，就是我这辈子最大的耻辱！",
    PSDM: "只要我的奔腾4不爆炸，就能传给下一代！",
    BSDF: "一次点亮就是功德无量，不点亮就敲击两下。",
    BRDF: "我的纸片人老婆在纯白水冷舱里洗澡呢！",
    BREF: "用三期免息分期魔法，四舍五入这算白嫖！",
    PRDM: "猛禽展翅，这风扇转速瞬间达到龙卷风级！",
    BRDM: "在深夜敲击我的青轴，是给邻居听的高亢乐章！",
  };

  const bubbleQuote = customQuote || funnyQuotes[code] || "我也不知道我在干嘛，反正能亮就行";

  // Helper to split quote into two readable lines for speech bubble layout
  const splitQuote = (text: string) => {
    if (text.length <= 11) return [text, ""];
    const commaIdx = text.indexOf("，");
    if (commaIdx !== -1 && commaIdx > 3 && commaIdx < text.length - 3) {
      return [text.slice(0, commaIdx + 1), text.slice(commaIdx + 1)];
    }
    const mid = Math.ceil(text.length / 2);
    return [text.slice(0, mid), text.slice(mid)];
  };

  const [quoteL1, quoteL2] = splitQuote(bubbleQuote);

  // Grouping categories to match standard 16Personalities background colors
  let mbtiGroup: "analyst" | "diplomat" | "sentinel" | "explorer" = "sentinel";
  if (["PREF", "PRDF", "PSEE", "PREM"].includes(code)) {
    mbtiGroup = "analyst";
  } else if (["BSEF", "BSEE", "BSEM", "BREM"].includes(code)) {
    mbtiGroup = "diplomat";
  } else if (["PSDF", "PSEF", "PSDM", "BSDF"].includes(code)) {
    mbtiGroup = "sentinel";
  } else if (["BRDF", "BREF", "PRDM", "BRDM"].includes(code)) {
    mbtiGroup = "explorer";
  }

  // Pure SVG Palette Config matching the official 16Personalities art aesthetic
  const palettes = {
    analyst: {
      bgMain: "from-[#ECECF5] to-[#D5D5E8]",           // Warm purple amethyst
      textMain: "#452277",
      textColorTheme: "#6B3FA5",
      textColorCode: "#271250",
      suitPrimary: "#7E57C2",
      suitSecondary: "#5E35B1",
      hairColor: "#311B92",
      accent: "#B388FF",
      waveColor: "#C3B1E1",
    },
    diplomat: {
      bgMain: "from-[#E6F0EB] to-[#C9DFD3]",           // Sage plant green
      textMain: "#1E4D2B",
      textColorTheme: "#2E7D32",
      textColorCode: "#0F381A",
      suitPrimary: "#4CAF50",
      suitSecondary: "#388E3C",
      hairColor: "#1B5E20",
      accent: "#A5D6A7",
      waveColor: "#A9DFBF",
    },
    sentinel: {
      bgMain: "from-[#EBEEF5] to-[#CCD6E8]",           // Sky steel blue
      textMain: "#1B3B5F",
      textColorTheme: "#1976D2",
      textColorCode: "#0D223B",
      suitPrimary: "#2196F3",
      suitSecondary: "#1976D2",
      hairColor: "#0D47A1",
      accent: "#90CAF9",
      waveColor: "#AED6F1",
    },
    explorer: {
      bgMain: "from-[#F7ECE2] to-[#ECD1BC]",           // Ochre sunset melon
      textMain: "#7A3B0F",
      textColorTheme: "#D84315",
      textColorCode: "#5E250A",
      suitPrimary: "#FF7043",
      suitSecondary: "#E64A19",
      hairColor: "#3E2723",
      accent: "#FFAB91",
      waveColor: "#EDBB99",
    }
  };

  const p = palettes[mbtiGroup];

  return (
    <div className="w-full max-w-[460px] aspect-[5/4] rounded-2xl overflow-hidden shadow-xl border border-gray-200/50 relative bg-[#F4F1EA]">
      <svg
        className="cyber-avatar-svg w-full h-full select-none"
        viewBox="0 0 500 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Background Gradient */}
          <linearGradient id={`bg-grad-${code}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={mbtiGroup === "analyst" ? "#F5F3FF" : mbtiGroup === "diplomat" ? "#F0FDF4" : mbtiGroup === "sentinel" ? "#F0F9FF" : "#FFF7ED"} />
            <stop offset="100%" stopColor={mbtiGroup === "analyst" ? "#DDD6FE" : mbtiGroup === "diplomat" ? "#BBF7D0" : mbtiGroup === "sentinel" ? "#BAE6FD" : "#FFEDD5"} />
          </linearGradient>

          {/* Suit Gradient */}
          <linearGradient id={`suit-grad-${code}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={p.suitPrimary} />
            <stop offset="100%" stopColor={p.suitSecondary} />
          </linearGradient>

          {/* Paper texture feeling for authentic watercolor-cut appearance */}
          <filter id={`texture-paper-${code}`} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" result="noise" />
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.04 0" />
            <feComposite operator="in" in2="SourceGraphic" />
          </filter>
        </defs>

        {/* 🎨 Base Background */}
        <rect width="500" height="400" fill={`url(#bg-grad-${code})`} />

        {/* 🏔️ Soft Overlapping Scenery Mountains/Hills (Isometric Vector Style) */}
        <path d="M100,400 Q200,310 320,350 Q400,370 500,320 L500,400 Z" fill={p.waveColor} opacity="0.35" />
        <path d="M150,400 Q260,336 370,372 Q430,366 500,344 L500,400 Z" fill={p.waveColor} opacity="0.55" />
        <path d="M180,400 Q290,360 410,385 L500,375 L500,400 Z" fill={p.waveColor} opacity="0.85" />

        {/* 📢 16Personalities Funny Speech Bubble Module (Top-Right) */}
        <g transform="translate(270, 20)">
          {/* Bubble dialog box shadow */}
          <rect x="-1" y="1" width="204" height="66" rx="14" fill="#0C0414" opacity="0.06" />
          {/* Main Bubble box */}
          <rect x="0" y="0" width="202" height="64" rx="14" fill="#FFFFFF" stroke="#3F3F46" strokeWidth="1.2" />
          {/* Bubble Arrow pointing down/left towards the head */}
          <path d="M 50,64 L 40,78 L 56,64 Z" fill="#FFFFFF" stroke="#3F3F46" strokeWidth="1.2" />
          {/* Cover border overlap to blend Arrow seamlessly */}
          <path d="M 49,63.4 L 57,63.4" stroke="#FFFFFF" strokeWidth="2.5" />

          {/* Bubble Texts (Custom tailored funny descriptions) */}
          <text 
            x="101" 
            y={quoteL2 ? 26 : 35} 
            fill="#1F2937" 
            fontSize="10.5" 
            fontWeight="bold" 
            fontFamily="system-ui, -apple-system, sans-serif" 
            textAnchor="middle"
          >
            {quoteL1}
          </text>
          {quoteL2 && (
            <text 
              x="101" 
              y="46" 
              fill="#1F2937" 
              fontSize="10.5" 
              fontWeight="bold" 
              fontFamily="system-ui, -apple-system, sans-serif" 
              textAnchor="middle"
            >
              {quoteL2}
            </text>
          )}
        </g>

        {/* 👤 16Personalities Isometric Confident Shrugging Flat Vector Character */}
        <g transform="translate(200, 45)">
          
          {/* Character shadow on ground */}
          <ellipse cx="140" cy="336" rx="55" ry="8" fill="#0C0414" opacity="0.12" />

          {/* 👖 Pants & Shoes */}
          {/* Shoes */}
          <path d="M100,326 L84,334 L120,334 L122,326 Z" fill="#1E1E2F" />
          <path d="M152,326 L154,334 L190,334 L174,326 Z" fill="#1E1E2F" />
          {/* Left leg & Right leg */}
          <polygon points="102,285 98,326 122,326 124,285" fill={p.suitSecondary} />
          <polygon points="152,285 150,326 174,326 172,285" fill={p.suitSecondary} />

          {/* 🧥 Torso & Coat with Buttons */}
          <polygon points="98,188 178,188 172,288 104,288" fill={`url(#suit-grad-${code})`} />
          <line x1="138" y1="188" x2="138" y2="288" stroke={p.suitSecondary} strokeWidth="1.2" />
          
          {/* Smart rounded coat buttons */}
          <circle cx="138" cy="216" r="3.2" fill={p.accent} />
          <circle cx="138" cy="242" r="3.2" fill={p.accent} />
          <circle cx="138" cy="268" r="3.2" fill={p.accent} />

          {/* 🪡 Personality-Specific Custom Clothing Embellishments */}
          {code === "BSEF" && (
            <g>
              <polygon points="135,188 141,188 144,232 138,242 132,232" fill="#EF4444" stroke="#B91C1C" strokeWidth="0.8" />
              <polygon points="134,188 142,188 140,198 136,198" fill="#B91C1C" />
            </g>
          )}
          {code === "PRDF" && (
            <g>
              <path d="M128,188 Q138,206 148,188" stroke="#FBBF24" strokeWidth="1.5" fill="none" />
              <circle cx="138" cy="204" r="5" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
              <text x="138" y="207.5" fill="#92400E" fontSize="7" fontWeight="bold" textAnchor="middle">$</text>
            </g>
          )}
          {code === "PSEE" && (
            <g>
              <rect x="127" y="206" width="22" height="22" rx="2" fill="#0F172A" stroke="#22C55E" strokeWidth="1.2" />
              <text x="138" y="220" fill="#22C55E" fontSize="9" fontWeight="950" textAnchor="middle" fontFamily="monospace">Xeon</text>
            </g>
          )}
          {code === "BREM" && (
            <g>
              <circle cx="156" cy="208" r="9" fill="#EF4444" stroke="#FFF" strokeWidth="1.2" />
              <text x="156" y="211.5" fill="#FFF" fontSize="10" fontWeight="900" textAnchor="middle">砍</text>
            </g>
          )}
          {code === "PSDF" && (
            <g>
              <polygon points="126,205 150,205 146,229 130,229" fill="#FFF" opacity="0.15" />
              <path d="M132,223 L138,211 L144,223 Z" fill="#EF4444" />
              <circle cx="138" cy="220" r="1" fill="#FFF" />
            </g>
          )}
          {code === "BSEE" && (
            <g>
              <rect x="110" y="200" width="24" height="15" rx="1" fill="#FFF" stroke="#78350F" strokeWidth="0.8" transform="rotate(12, 122, 207)" />
              <text x="122" y="210" fill="#EF4444" fontSize="7.5" fontWeight="black" textAnchor="middle" transform="rotate(12, 122, 207)" fontFamily="monospace">易碎</text>
            </g>
          )}

          {/* 🪡 Personality-Specific Custom Clothing Embellishments */}
          {code === "BSEF" && (
            <g>
              <polygon points="135,188 141,188 144,232 138,242 132,232" fill="#EF4444" stroke="#B91C1C" strokeWidth="0.8" />
              <polygon points="134,188 142,188 140,198 136,198" fill="#B91C1C" />
            </g>
          )}
          {code === "PRDF" && (
            <g>
              <path d="M128,188 Q138,206 148,188" stroke="#FBBF24" strokeWidth="1.5" fill="none" />
              <circle cx="138" cy="204" r="5" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
              <text x="138" y="207.5" fill="#92400E" fontSize="7" fontWeight="bold" textAnchor="middle">$</text>
            </g>
          )}
          {code === "PSEE" && (
            <g>
              <rect x="127" y="206" width="22" height="22" rx="2" fill="#0F172A" stroke="#22C55E" strokeWidth="1.2" />
              <text x="138" y="220" fill="#22C55E" fontSize="9" fontWeight="950" textAnchor="middle" fontFamily="monospace">Xeon</text>
            </g>
          )}
          {code === "BREM" && (
            <g>
              <circle cx="156" cy="208" r="9" fill="#EF4444" stroke="#FFF" strokeWidth="1.2" />
              <text x="156" y="211.5" fill="#FFF" fontSize="10" fontWeight="900" textAnchor="middle">砍</text>
            </g>
          )}
          {code === "PSDF" && (
            <g>
              <polygon points="126,205 150,205 146,229 130,229" fill="#FFF" opacity="0.15" />
              <path d="M132,223 L138,211 L144,223 Z" fill="#EF4444" />
              <circle cx="138" cy="220" r="1" fill="#FFF" />
            </g>
          )}
          {code === "BSEE" && (
            <g>
              <rect x="110" y="200" width="24" height="15" rx="1" fill="#FFF" stroke="#78350F" strokeWidth="0.8" transform="rotate(12, 122, 207)" />
              <text x="122" y="210" fill="#EF4444" fontSize="7.5" fontWeight="black" textAnchor="middle" transform="rotate(12, 122, 207)" fontFamily="monospace">易碎</text>
            </g>
          )}

          {/* 🤷 Helper Pose-Specific Dynamic Custom Arm & Accessories Module */}
          {(() => {
            const getPoseSelect = () => {
              if (poseOverride) return poseOverride;
              if (["BSEM", "BSDF"].includes(code)) return "pray";
              if (["BSEF", "BREF", "BREM"].includes(code)) return "finance";
              if (["BRDF", "PRDM", "BRDM"].includes(code)) return "wavyheart";
              if (["PSEE", "PREM", "PRDF", "PREF"].includes(code)) return "overclock";
              if (["BSEE"].includes(code)) return "cardboard";
              return "crossing";
            };

            const poseSelect = getPoseSelect();

            if (poseSelect === "pray") {
              return (
                <g>
                  {/* LEFT ARM (Inward prayer bent) */}
                  <polygon points="102,192 112,232 130,232 116,192" fill={p.suitPrimary} />
                  <polygon points="112,232 132,232 138,218 118,218" fill={p.suitSecondary} />
                  <polygon points="132,232 138,202 135,202 129,228" fill="#ECD5C8" stroke="#D19F87" strokeWidth="0.5" />

                  {/* RIGHT ARM (Inward prayer bent) */}
                  <polygon points="174,192 164,232 146,232 160,192" fill={p.suitPrimary} />
                  <polygon points="164,232 146,232 138,218 158,218" fill={p.suitSecondary} />
                  <polygon points="146,232 138,202 141,202 147,228" fill="#ECD5C8" stroke="#D19F87" strokeWidth="0.5" />

                  {/* Pure Buddha golden glowing halo behind character chest to make pray pop */}
                  <circle cx="138" cy="115" r="46" stroke="#FDE047" strokeWidth="2.2" strokeDasharray="5,6" fill="none" opacity="0.75" />
                </g>
              );
            }

            if (poseSelect === "finance") {
              return (
                <g>
                  {/* LEFT ARM on waist/hip */}
                  <polygon points="102,192 78,218 90,228 110,200" fill={p.suitPrimary} />
                  <polygon points="78,218 96,242 104,236 86,214" fill={p.suitSecondary} />
                  <polygon points="96,242 108,236 102,230 92,236" fill="#ECD5C8" stroke="#D19F87" strokeWidth="0.5" />

                  {/* RIGHT ARM displaying voucher ledger slip */}
                  <polygon points="174,192 208,220 196,230 166,200" fill={p.suitPrimary} />
                  <polygon points="208,220 192,246 182,238 198,214" fill={p.suitSecondary} />
                  <polygon points="192,246 186,252 178,244 182,238" fill="#ECD5C8" stroke="#D19F87" strokeWidth="0.5" />
                  
                  {/* Coupon overlay slip */}
                  <g transform="translate(182, 230) rotate(12)">
                    <rect x="0" y="0" width="34" height="18" rx="2" fill="#22C55E" stroke="#15803D" strokeWidth="0.8" />
                    <text x="17" y="12" fill="#FFF" fontSize="8.5" fontWeight="900" textAnchor="middle">￥券</text>
                    <line x1="6" y1="2" x2="6" y2="16" stroke="#FFF" strokeWidth="0.8" strokeDasharray="2,2" />
                  </g>
                </g>
              );
            }

            if (poseSelect === "wavyheart") {
              return (
                <g>
                  {/* LEFT ARM high waving greeting */}
                  <polygon points="102,192 74,164 88,154 112,184" fill={p.suitPrimary} />
                  <polygon points="74,164 54,128 66,122 84,156" fill={p.suitSecondary} />
                  <polygon points="54,128 42,108 34,116 46,134 54,128" fill="#ECD5C8" stroke="#D19F87" strokeWidth="0.5" />
                  <line x1="42" y1="110" x2="35" y2="104" stroke="#D19F87" strokeWidth="1" />
                  <line x1="46" y1="114" x2="39" y2="108" stroke="#D19F87" strokeWidth="1" />
                  
                  {/* Pink waving action sweeps */}
                  <path d="M 28,114 Q 22,120 28,126" stroke="#F472B6" strokeWidth="1.2" fill="none" />
                  <path d="M 24,110 Q 16,118 24,128" stroke="#F472B6" strokeWidth="1.2" fill="none" opacity="0.6" />

                  {/* RIGHT ARM proudly resting near waist */}
                  <polygon points="174,192 198,218 186,228 166,200" fill={p.suitPrimary} />
                  <polygon points="198,218 182,242 174,236 190,214" fill={p.suitSecondary} />
                  <polygon points="182,242 170,240 176,232" fill="#ECD5C8" opacity="0.9" />
                </g>
              );
            }

            if (poseSelect === "overclock") {
              return (
                <g>
                  {/* LEFT ARM holding custom high tech RTX GPU block */}
                  <polygon points="102,192 92,228 110,228 114,192" fill={p.suitPrimary} />
                  <polygon points="92,228 122,230 118,218 96,218" fill={p.suitSecondary} />
                  <polygon points="122,230 130,224 124,216" fill="#ECD5C8" />
                  
                  {/* Dynamic RTX block in hand */}
                  <g transform="translate(108, 206) rotate(-5)">
                    <rect x="0" y="0" width="34" height="20" rx="2" fill="#1E293B" stroke="#06B6D4" strokeWidth="1.2" />
                    <circle cx="10" cy="10" r="6" fill="#334155" stroke="#22D3EE" strokeWidth="1" />
                    <line x1="8" y1="10" x2="12" y2="10" stroke="#FFF" strokeWidth="1" />
                    <line x1="10" y1="8" x2="10" y2="12" stroke="#FFF" strokeWidth="1" />
                    <rect x="22" y="4" width="8" height="12" fill="#0284C7" />
                    <text x="26" y="11" fill="#FFF" fontSize="5" fontWeight="black" textAnchor="middle">RTX</text>
                  </g>

                  {/* RIGHT ARM pointing finger straight to the sky limit */}
                  <polygon points="174,192 196,164 186,154 166,184" fill={p.suitPrimary} />
                  <polygon points="196,164 190,122 202,118 206,158" fill={p.suitSecondary} />
                  <polygon points="190,122 188,96 195,96 202,118" fill="#ECD5C8" stroke="#D19F87" strokeWidth="0.5" />
                  <text x="194" y="90" fill="#EAB308" fontSize="6.5" fontWeight="950" textAnchor="middle">6.0G</text>
                </g>
              );
            }

            if (poseSelect === "cardboard") {
              return (
                <g>
                  {/* LEFT ARM carrying cardboard flap */}
                  <polygon points="102,192 82,226 98,236 112,202" fill={p.suitPrimary} />
                  <polygon points="82,226 112,242 118,230 94,220" fill={p.suitSecondary} />
                  <polygon points="112,242 120,234 114,228" fill="#ECD5C8" />

                  {/* RIGHT ARM carrying cardboard flap */}
                  <polygon points="174,192 194,226 178,236 162,202" fill={p.suitPrimary} />
                  <polygon points="194,226 164,242 158,230 182,220" fill={p.suitSecondary} />
                  <polygon points="164,242 156,234 162,228" fill="#ECD5C8" />

                  {/* 📦 Gigantic Corrugated Cardboard DIY Box */}
                  <g transform="translate(104, 218)">
                    <rect x="0" y="0" width="68" height="38" rx="2" fill="#D6AF8E" stroke="#78350F" strokeWidth="1.2" />
                    <rect x="26" y="0" width="16" height="38" fill="#FDE047" opacity="0.85" />
                    <line x1="34" y1="0" x2="34" y2="38" stroke="#CA8A04" strokeWidth="0.8" />
                    <text x="34" y="22" fill="#854D0E" fontSize="7.2" fontWeight="black" textAnchor="middle" fontFamily="monospace">PC箱</text>
                    <line x1="6" y1="8" x2="18" y2="8" stroke="#78350F" strokeWidth="0.8" />
                    <line x1="6" y1="12" x2="14" y2="12" stroke="#78350F" strokeWidth="0.8" />
                  </g>
                </g>
              );
            }

            // Confident Double crossed arms pose
            return (
              <g>
                {/* LEFT ARM crossing over */}
                <polygon points="102,192 90,224 148,224 142,200" fill={p.suitPrimary} />
                <polygon points="90,224 148,224 146,212 96,212" fill={p.suitSecondary} />
                <polygon points="148,224 154,216 142,212" fill="#ECD5C8" stroke="#D19F87" strokeWidth="0.5" />

                {/* RIGHT ARM crossing under */}
                <polygon points="174,192 186,220 128,220 134,196" fill={p.suitPrimary} />
                <polygon points="186,220 128,212 124,224 180,224" fill={p.suitSecondary} />
                <polygon points="128,212 122,218 132,222" fill="#ECD5C8" stroke="#D19F87" strokeWidth="0.5" />
              </g>
            );
          })()}

          {/* 頸 Neck and Head */}
          <polygon points="128,188 148,188 145,115 129,115" fill="#DEC1B0" />
          
          {/* 3D Tilted Isometric Geometric Face Block */}
          <g transform="rotate(8, 137, 130)">
            <polygon points="105,95 165,85 178,115 168,143 118,155 Z" fill="#F7EBE4" />
            <polygon points="105,95 118,155 102,140 Z" fill="#ECD5C8" /> {/* 3D Chin Edge */}

            {/* Cute Dot Eyes & Smug Smile */}
            <circle cx="132" cy="116" r="2.8" fill="#1E293B" />
            <circle cx="152" cy="112" r="2.8" fill="#1E293B" />
            {/* Soft eyebrows */}
            <path d="M 126,110 Q 132,108 135,112" stroke="#3E2723" strokeWidth="1.5" fill="none" />
            <path d="M 148,106 Q 154,105 157,109" stroke="#3E2723" strokeWidth="1.5" fill="none" />
            {/* Confident, cheerful line smile (shrugging & carefree vibe!) */}
            <path d="M 132,136 Q 146,138 152,130" stroke="#3E2723" strokeWidth="1.8" fill="none" />

            {/* 👓 16Personalities-Specific Custom Face Accessories */}
            {code === "PREF" && (
              <g>
                <path d="M124,116 L138,116 M144,112 L158,112" stroke="#EC4899" strokeWidth="2.5" />
                <circle cx="131" cy="116" r="6" stroke="#4F46E5" strokeWidth="1.5" fill="none" />
                <circle cx="151" cy="112" r="6" stroke="#EC4899" strokeWidth="1.5" fill="none" />
                <line x1="137" y1="114" x2="145" y2="114" stroke="#D35BF0" strokeWidth="1.5" />
              </g>
            )}
            {code === "PRDF" && (
              <g>
                <polygon points="120,105 164,101 160,123 122,126" fill="#1E1B4B" stroke="#EAB308" strokeWidth="1.2" />
                <rect x="128" y="110" width="26" height="5" fill="#EAB308" opacity="0.8" />
              </g>
            )}
            {code === "PSEE" && (
              <g>
                <circle cx="132" cy="116" r="6.5" fill="#10B981" fillOpacity="0.4" stroke="#047857" strokeWidth="1.2" />
                <circle cx="152" cy="112" r="6.5" fill="#10B981" fillOpacity="0.4" stroke="#047857" strokeWidth="1.2" />
                <line x1="138" y1="114" x2="146" y2="114" stroke="#047857" strokeWidth="1.5" />
              </g>
            )}
            {code === "PREM" && (
              <g>
                <circle cx="152" cy="112" r="7.5" stroke="#475569" strokeWidth="2" fill="none" />
                <circle cx="152" cy="112" r="5" fill="#38BDF8" fillOpacity="0.5" />
                <line x1="156" y1="106" x2="172" y2="103" stroke="#475569" strokeWidth="1" />
              </g>
            )}
            {code === "BSEM" && (
              <g>
                {/* Cover original eyes with skin color */}
                <circle cx="132" cy="116" r="4.2" fill="#F7EBE4" />
                <circle cx="152" cy="112" r="4.2" fill="#F7EBE4" />
                {/* Draw closed meditative eyes */}
                <path d="M 126,118 Q 132,121 138,118" stroke="#1E293B" strokeWidth="1.8" fill="none" />
                <path d="M 146,114 Q 152,117 158,114" stroke="#1E293B" strokeWidth="1.8" fill="none" />
              </g>
            )}
            {code === "BREM" && (
              <g>
                <polygon points="135,70 162,65 152,110 128,112" fill="#EF4444" stroke="#FEE2E2" strokeWidth="0.8" />
                <text x="145" y="85" fill="#FFF" fontSize="6.5" fontWeight="900" transform="rotate(-10, 145, 85)">-¥99</text>
                <text x="142" y="97" fill="#FFF" fontSize="5" fontWeight="bold" transform="rotate(-10, 142, 97)">拼多多</text>
              </g>
            )}
            {code === "PSDF" && (
              <g>
                <path d="M125,122 Q132,126 139,122" stroke="#6366F1" strokeWidth="1.8" fill="none" opacity="0.8" />
                <path d="M145,118 Q152,122 159,118" stroke="#6366F1" strokeWidth="1.8" fill="none" opacity="0.8" />
                {/* A tiny bead of cold sweat dripping on cheek */}
                <path d="M123,128 Q121,133 123,136 Q125,133 123,128" fill="#38BDF8" />
              </g>
            )}
            {code === "PSEF" && (
              <g>
                <polygon points="120,122 168,116 160,150 122,152 Z" fill="#18181B" stroke="#3F3F46" strokeWidth="0.8" />
                <line x1="124" y1="130" x2="164" y2="124" stroke="#3F3F46" strokeWidth="0.8" />
              </g>
            )}
            {code === "PSDM" && (
              <g>
                {/* Chunky retro frames */}
                <rect x="123" y="110" width="16" height="12" rx="2" stroke="#000" strokeWidth="1.8" fill="none" />
                <rect x="143" y="106" width="16" height="12" rx="2" stroke="#000" strokeWidth="1.8" fill="none" />
                <line x1="139" y1="114" x2="143" y2="114" stroke="#000" strokeWidth="1.8" />
                {/* Sage Gray beard */}
                <polygon points="118,142 158,136 142,168 126,168" fill="#94A3B8" />
                <polygon points="124,142 152,138 140,160 128,160" fill="#E2E8F0" />
              </g>
            )}
            {code === "BSDF" && (
              <g>
                <circle cx="143" cy="98" r="2.5" fill="#EF4444" />
              </g>
            )}
            {code === "BRDF" && (
              <g>
                {/* Pink diagonal blush marks on cheeks */}
                <line x1="122" y1="126" x2="126" y2="120" stroke="#F472B6" strokeWidth="1.2" />
                <line x1="126" y1="126" x2="130" y2="120" stroke="#F472B6" strokeWidth="1.2" />
                <line x1="158" y1="121" x2="162" y2="115" stroke="#F472B6" strokeWidth="1.2" />
                <line x1="162" y1="121" x2="166" y2="115" stroke="#F472B6" strokeWidth="1.2" />
              </g>
            )}
            {code === "PRDM" && (
              <g>
                {/* Red shining mecha eye */}
                <circle cx="152" cy="112" r="3.2" fill="#EF4444" />
                <path d="M142,110 L162,114" stroke="#10B981" strokeWidth="1.2" opacity="0.6" />
              </g>
            )}
          </g>

          {/* 💇 Styled Hair polygonal layers based on the selected group */}
          <g transform="translate(0, 0)">
            {mbtiGroup === "analyst" && code !== "BSEM" && (
              <g>
                {/* Purplish Amethyst messy hair spikes */}
                <polygon points="96,145 104,80 124,75 120,150" fill={p.hairColor} />
                <polygon points="120,78 150,55 180,72 178,110 162,110 115,115" fill={p.hairColor} opacity="0.95" />
                <polygon points="168,76 186,85 184,115 174,120" fill={p.hairColor} />
                <polygon points="102,120 114,115 110,155" fill={p.hairColor} />
              </g>
            )}
            {mbtiGroup === "diplomat" && code !== "BSEM" && (
              <g>
                {/* Rounded flowy forest-leaf locks */}
                <path d="M96,140 C92,100 106,75 126,75 C146,75 174,55 184,80 C194,105 184,130 178,145 Z" fill={p.hairColor} />
                <path d="M102,120 C96,105 115,85 125,100 C135,115 140,140 126,148 Z" fill={p.hairColor} opacity="0.88" />
              </g>
            )}
            {mbtiGroup === "sentinel" && code !== "BSEM" && (
              <g>
                {/* Tidy, rigid helmet-style blocks */}
                <polygon points="98,142 104,85 132,80 134,148" fill={p.hairColor} />
                <polygon points="130,80 165,70 184,90 180,122 170,125 132,120" fill={p.hairColor} />
                <polygon points="174,90 186,96 184,125 172,130" fill={p.hairColor} />
              </g>
            )}
            {mbtiGroup === "explorer" && code !== "BSEM" && (
              <g>
                {/* Wavy energetic sweeps */}
                <path d="M96,142 Q92,85 128,76 T186,82 T178,142 Z" fill={p.hairColor} />
                <path d="M104,115 Q120,65 152,70 T184,110" fill={p.hairColor} opacity="0.9" />
              </g>
            )}
          </g>

          {/* 🎩 Unique Personality-Specific Head Gear Extra Overlays */}
          {code === "PREF" && (
            <g>
              {/* Headphone band */}
              <path d="M102,114 C100,60 178,54 174,110" stroke="#D35BF0" strokeWidth="3.5" fill="none" />
              {/* Left Earpad */}
              <rect x="94" y="98" width="10" height="24" rx="4" fill="#A855F7" stroke="#D35BF0" strokeWidth="1" />
              <circle cx="99" cy="110" r="2.5" fill="#FFF" />
              {/* Right Earpad */}
              <rect x="168" y="94" width="10" height="24" rx="4" fill="#A855F7" stroke="#D35BF0" strokeWidth="1" />
              <circle cx="173" cy="106" r="2.5" fill="#FFF" />
            </g>
          )}
          {code === "PRDF" && (
            <g>
              <polygon points="120,68 128,52 136,60 144,52 152,60 160,52 166,66 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="1" />
              <circle cx="120" cy="68" r="1.5" fill="#EF4444" />
              <circle cx="136" cy="60" r="1.5" fill="#3B82F6" />
              <circle cx="152" cy="60" r="1.5" fill="#10B981" />
              <circle cx="166" cy="66" r="1.5" fill="#EF4444" />
            </g>
          )}
          {code === "BSEE" && (
            <g>
              <polygon points="108,70 162,62 170,92 116,100 Z" fill="#D97706" stroke="#78350F" strokeWidth="1.2" />
              <polygon points="116,100 170,92 165,108 112,115 Z" fill="#B45309" opacity="0.9" />
              {/* "FRAGILE" sticker */}
              <rect x="124" y="78" width="22" height="12" rx="1" fill="#FEE2E2" />
              <text x="135" y="86" fill="#DC2626" fontSize="5" fontWeight="900" textAnchor="middle">白嫖</text>
            </g>
          )}
          {code === "BSEM" && (
            <g>
              {/* Render a bald cap overlay matching skin color */}
              <path d="M102,120 Q94,62 140,70 T178,110 L168,143 L118,155 Z" fill="#F7EBE4" />
              {/* Shading */}
              <path d="M102,120 Q94,62 140,70" stroke="#ECD5C8" strokeWidth="3" fill="none" />
              {/* 6 holy bald scar dots */}
              <circle cx="128" cy="85" r="1.8" fill="#D1A186" />
              <circle cx="138" cy="83" r="1.8" fill="#D1A186" />
              <circle cx="148" cy="81" r="1.8" fill="#D1A186" />
              <circle cx="126" cy="94" r="1.8" fill="#D1A186" />
              <circle cx="136" cy="92" r="1.8" fill="#D1A186" />
              <circle cx="146" cy="90" r="1.8" fill="#D1A186" />
            </g>
          )}
          {code === "BSDF" && (
            <g>
              <circle cx="138" cy="115" r="48" stroke="#FBBF24" strokeWidth="2.5" strokeDasharray="6,4" fill="none" opacity="0.7" />
              <circle cx="138" cy="115" r="42" stroke="#FDE047" strokeWidth="1.5" fill="none" opacity="0.4" />
            </g>
          )}
          {code === "BRDF" && (
            <g>
              {/* Left Ear */}
              <polygon points="108,68 102,46 122,58 Z" fill="#F472B6" stroke="#9D174D" strokeWidth="1" />
              <polygon points="111,65 106,52 118,60 Z" fill="#FCE7F3" />
              {/* Right Ear */}
              <polygon points="152,62 164,42 160,60 Z" fill="#F472B6" stroke="#9D174D" strokeWidth="1" />
              <polygon points="154,59 161,48 158,58 Z" fill="#FCE7F3" />
            </g>
          )}
          {code === "BREF" && (
            <g>
              {/* Top Hat body */}
              <polygon points="114,64 124,24 154,18 160,56 Z" fill="#1F2937" stroke="#111827" strokeWidth="1.2" />
              {/* Hat brim ribbon (red) */}
              <polygon points="117,58 120,50 157,44 159,51 Z" fill="#EF4444" />
              {/* Hat Brim */}
              <ellipse cx="137" cy="62" rx="30" ry="7" fill="#1F2937" stroke="#111827" strokeWidth="1.2" />
            </g>
          )}
          {code === "BRDM" && (
            <g>
              {/* Headphone band over head */}
              <path d="M102,114 C100,60 178,54 174,110" stroke="#334155" strokeWidth="3" fill="none" />
              {/* Left Earpad */}
              <circle cx="98" cy="112" r="10" fill="#4B5563" stroke="#1F2937" strokeWidth="1" />
              <circle cx="98" cy="112" r="6" fill="#9CA3AF" />
              {/* Right Earpad */}
              <circle cx="172" cy="108" r="10" fill="#4B5563" stroke="#1F2937" strokeWidth="1" />
              <circle cx="172" cy="108" r="6" fill="#9CA3AF" />
            </g>
          )}

        </g>

        {/* 🏷️ Info Card Elements on left half of the SVG */}
        <g transform="translate(35, 75)">
          {/* Small Theme tag */}
          <text 
            x="0" 
            y="0" 
            fill={p.textMain} 
            fontSize="15.5" 
            fontWeight="bold" 
            fontFamily="system-ui, -apple-system, sans-serif"
            opacity="0.85"
            letterSpacing="0.5"
          >
            你的 PBTI 人格类型是
          </text>

          {/* Core code (e.g. BSEE / PREF) - Big, elegant bold typography */}
          <text 
            x="-2" 
            y="70" 
            fill={p.textColorCode} 
            fontSize="58" 
            fontWeight="900" 
            fontFamily="Impact, -apple-system, sans-serif" 
            letterSpacing="3"
          >
            {code}
          </text>

          {/* Sincere yet hilarious Chinese description name */}
          <text 
            x="0" 
            y="114" 
            fill={p.textColorTheme} 
            fontSize={nameFontSize} 
            fontWeight="900" 
            fontFamily="system-ui, -apple-system, sans-serif"
          >
            {nameLabel}
          </text>

          {/* Formula rating representation (e.g. "PB-250250" style funny string) */}
          <g transform="translate(0, 142)">
            {/* Small card plate tag */}
            <rect x="0" y="0" width="130" height="24" rx="12" fill="#FFFFFF" stroke={p.suitPrimary} strokeWidth="1" opacity="0.65" />
            <text 
              x="65" 
              y="15" 
              fill={p.suitSecondary} 
              fontSize="10" 
              fontWeight="bold" 
              fontFamily="Courier New, monospace" 
              textAnchor="middle"
            >
              PB-{code.split("").map(c => c.charCodeAt(0)).join("").slice(0, 6)}
            </text>
          </g>

          {/* Keywords lists decoration below */}
          <g transform="translate(0, 192)">
            <text x="0" y="0" fill={p.textMain} fontSize="11" fontWeight="bold" opacity="0.6">
              • 硬件倾向性： {mbtiGroup.toUpperCase()}型
            </text>
            <text x="0" y="18" fill={p.textMain} fontSize="11" fontWeight="bold" opacity="0.6">
              • 极客雷达： 特有倾向 #{config.keywords[0]}
            </text>
            <text x="0" y="36" fill={p.textMain} fontSize="11" fontWeight="bold" opacity="0.6">
              • 核心属性： 追求 #{config.keywords[1]}
            </text>
          </g>
        </g>

        {/* Apply subtle retro texture paper filter */}
        <rect width="500" height="400" fill="transparent" filter={`url(#texture-paper-${code})`} pointerEvents="none" />

      </svg>
    </div>
  );
}
