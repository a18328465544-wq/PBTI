/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { Personality, PCConfig, AnswerWeights } from "../types";
import { QUESTIONS, PERSONALITIES } from "../data";
import { 
  RefreshCw, Download, Sparkles, CheckCircle2, ShoppingCart, Flame, ShieldAlert, BadgeInfo, Laugh, Info 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import html2canvas from "html2canvas";
import { 
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip 
} from "recharts";
import CyberAvatar from "./CyberAvatar";

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 border border-gray-200/80 rounded-xl shadow-md text-xs font-semibold text-gray-800">
        <p className="label">{`${payload[0].name} : ${payload[0].value}分`}</p>
      </div>
    );
  }
  return null;
};

interface ResultViewProps {
  nickname: string;
  weights: AnswerWeights;
  onRestart: () => void;
}

export default function ResultView({ nickname, weights, onRestart }: ResultViewProps) {
  // 1. Calculate dimensions
  const scoreP = weights.P || 0;
  const scoreB = weights.B || 0;
  const scoreR = weights.R || 0;
  const scoreS = weights.S || 0;
  const scoreE = weights.E || 0;
  const scoreD = weights.D || 0;
  const scoreF = weights.F || 0;
  const scoreM = weights.M || 0;

  // Determine 4-letter primary configuration
  const d1 = scoreP >= scoreB ? "P" : "B";
  const d2 = scoreR >= scoreS ? "R" : "S";
  const d3 = scoreE >= scoreD ? "E" : "D";
  const d4 = scoreF >= scoreM ? "F" : "M";
  const primaryCode = `${d1}${d2}${d3}${d4}`;

  // Find primary personality profile
  const primaryPersonality = PERSONALITIES[primaryCode] || PERSONALITIES["BSEF"];

  // Calculate secondary personality by identifying the "weakest margin" axis and flipping it
  const marginPB = Math.abs(scoreP - scoreB);
  const marginRS = Math.abs(scoreR - scoreS);
  const marginED = Math.abs(scoreE - scoreD);
  const marginFM = Math.abs(scoreF - scoreM);

  const margins = [
    { dimension: 1, val: marginPB },
    { dimension: 2, val: marginRS },
    { dimension: 3, val: marginED },
    { dimension: 4, val: marginFM }
  ];

  margins.sort((a, b) => a.val - b.val);
  const weakestDimension = margins[0].dimension;

  let secondaryCode = primaryCode;
  if (weakestDimension === 1) {
    secondaryCode = `${d1 === "P" ? "B" : "P"}${d2}${d3}${d4}`;
  } else if (weakestDimension === 2) {
    secondaryCode = `${d1}${d2 === "R" ? "S" : "R"}${d3}${d4}`;
  } else if (weakestDimension === 3) {
    secondaryCode = `${d1}${d2}${d3 === "E" ? "D" : "E"}${d4}`;
  } else {
    secondaryCode = `${d1}${d2}${d3}${d4 === "F" ? "M" : "F"}`;
  }

  const secondaryPersonality = PERSONALITIES[secondaryCode] || PERSONALITIES["BSDF"];

  // Responsive state & Tab selector state for Mobile Viewport Mode
  const [isMobile, setIsMobile] = useState(false);
  const [activeTab, setActiveTab] = useState<"PROFILE" | "BUILD">("PROFILE");

  // CyberAvatar behavior interaction states
  const [poseOverride, setPoseOverride] = useState<"pray" | "finance" | "wavyheart" | "overclock" | "cardboard" | "crossing" | undefined>(undefined);
  const [customQuote, setCustomQuote] = useState("");

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024); // Sync with Tailwind lg breakpoint
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Radar chart data mapped to user-friendly titles, dynamically scaled down on mobile to prevent text overflows
  const radarData = [
    { name: isMobile ? "性能 P" : "性能追逐 (P)", value: scoreP },
    { name: isMobile ? "颜值 R" : "颜值灯效 (R)", value: scoreR },
    { name: isMobile ? "极客 E" : "极客动手 (E)", value: scoreE },
    { name: isMobile ? "追新 F" : "前沿追新 (F)", value: scoreF },
    { name: isMobile ? "性价比 B" : "性价比党 (B)", value: scoreB },
    { name: isMobile ? "静音 S" : "宁静消噪 (S)", value: scoreS },
    { name: isMobile ? "整机 D" : "伸手整机 (D)", value: scoreD },
    { name: isMobile ? "怀旧 M" : "旧货怀旧 (M)", value: scoreM }
  ];

  // Map pose to custom witty texts
  const poseQuotes: Record<string, string> = {
    pray: "点亮此机！庇佑功德值+999，十万跑分无一卡顿！",
    finance: "拼多多再砍我五毛，就能买得起至尊泰坦了！",
    wavyheart: "纯白全海景舱，我的老婆就在水冷排上站岗！",
    overclock: "电压加满超频 6.2G，让整栋楼电表颤抖吧！",
    cardboard: "鞋盒藏主板，省下三百买排骨吃他不香吗？",
    crossing: "配单合理到天衣无缝，这一套足够秒杀一众神机！"
  };

  // 2. Fetch Live dynamic configuration
  const [liveConfig, setLiveConfig] = useState<PCConfig | null>(null);
  const [loadingLive, setLoadingLive] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [generatingPoster, setGeneratingPoster] = useState(false);

  // Status updates during loading to entertain the user
  const [loadingStatus, setLoadingStatus] = useState("正在接入 AI 装机诊断中心...");

  const fetchLiveConfig = async () => {
    setLoadingLive(true);
    setLiveError(null);
    setLoadingStatus("🤖 正在接入 2026 实时硬件核心数据库...");

    const statuses = [
      "🔍 [检索中] 正在通过 AI 获取最新的 RTX 50系/锐龙 9000 硬件行市...",
      "⚡ [分析中] 正在校对华强北最新黑心机箱防割手挡板结构...",
      "🧱 [评估中] 评估拼多多满减优惠券及图拉丁经典鞋盒阻燃率...",
      "🤖 [计算中] 整合赛博人格参数与物理散热功耗平衡中...",
      "💎 [加载中] 正为您自动匹配 2026 最新最优的配单..."
    ];

    let currentStatusIdx = 0;
    const interval = setInterval(() => {
      if (currentStatusIdx < statuses.length) {
        setLoadingStatus(statuses[currentStatusIdx]);
        currentStatusIdx++;
      }
    }, 1500);

    try {
      const summaryText = `Performance score: ${scoreP}, Budget score: ${scoreB}, RGB: ${scoreR}, Silent: ${scoreS}, Expert: ${scoreE}, Direct: ${scoreD}, Futuristic: ${scoreF}, Memory: ${scoreM}. Key tendency: ${primaryCode}`;
      
      const res = await fetch("/api/get-realtime-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: primaryPersonality.code,
          name: primaryPersonality.name,
          tagline: primaryPersonality.tagline,
          roast: primaryPersonality.roast,
          nickname: nickname,
          answersSummary: summaryText
        })
      });

      const data = await res.json();
      clearInterval(interval);

      if (data.success && data.config) {
        setLiveConfig(data.config);
      } else {
        if (data.error === "GEMINI_API_KEY_MISSING") {
          setLiveError("API_KEY_NOT_FOUND");
        } else {
          setLiveError(data.message || "由于联网拥堵，未能获取到最新的实时配置。");
        }
      }
    } catch (err: any) {
      clearInterval(interval);
      console.error(err);
      setLiveError("网络超时或后台异常，已为您无缝切换至高匹配度离线配置！");
    } finally {
      setLoadingLive(false);
    }
  };

  useEffect(() => {
    fetchLiveConfig();
  }, []);

  const ratioPB = scoreP + scoreB === 0 ? 50 : Math.round((scoreP / (scoreP + scoreB)) * 100);
  const ratioRS = scoreR + scoreS === 0 ? 50 : Math.round((scoreR / (scoreR + scoreS)) * 100);
  const ratioED = scoreE + scoreD === 0 ? 50 : Math.round((scoreE / (scoreE + scoreD)) * 100);
  const ratioFM = scoreF + scoreM === 0 ? 50 : Math.round((scoreF / (scoreF + scoreM)) * 100);

  const displayedConfig = liveConfig || primaryPersonality.suitableConfig;

  // Generate and download poster
  const downloadPoster = async () => {
    if (generatingPoster) return;
    setGeneratingPoster(true);

    try {
      const element = document.getElementById("share-poster-card");
      if (!element) return;

      element.classList.remove("hidden");
      element.classList.add("flex");

      // Convert all SVGs inside the element to inline base64 images so html2canvas can render them correctly
      const svgs = element.querySelectorAll("svg");
      const replacementImages: { parent: Node; originSvg: SVGElement; img: HTMLImageElement }[] = [];
      const loadPromises: Promise<void>[] = [];

      svgs.forEach((svg) => {
        try {
          const svgString = new XMLSerializer().serializeToString(svg);
          const base64 = btoa(unescape(encodeURIComponent(svgString)));
          const dataUrl = `data:image/svg+xml;base64,${base64}`;
          
          const img = document.createElement("img");
          const rect = svg.getBoundingClientRect();
          const width = rect.width || svg.clientWidth || 200;
          const height = rect.height || svg.clientHeight || 200;
          
          img.width = width;
          img.height = height;
          img.style.width = `${width}px`;
          img.style.height = `${height}px`;
          
          const classes = svg.getAttribute("class") || (svg.className && svg.className.baseVal) || "";
          if (classes) {
            img.setAttribute("class", classes);
          }
          
          const pObj = new Promise<void>((resolve) => {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          });
          loadPromises.push(pObj);
          
          img.src = dataUrl;
          
          const parent = svg.parentNode;
          if (parent) {
            replacementImages.push({ parent, originSvg: svg, img });
            parent.replaceChild(img, svg);
          }
        } catch (e) {
          console.error("Failed to convert SVG to image", e);
        }
      });

      // Wait for all inline base64 images to decode/load
      await Promise.all(loadPromises);

      // Wait brief duration for layout calculations to resolve
      await new Promise((resolve) => setTimeout(resolve, 250));

      const canvas = await html2canvas(element, {
        useCORS: true,
        backgroundColor: null,
        scale: 2, 
        logging: false
      });

      // Restore original SVGs back to the DOM
      replacementImages.forEach(({ parent, originSvg, img }) => {
        try {
          parent.replaceChild(originSvg, img);
        } catch (e) {
          console.error("Failed to restore SVG", e);
        }
      });

      element.classList.add("hidden");
      element.classList.remove("flex");

      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `PBTI_赛博装机人格诊断书_${nickname}.png`;
      link.href = dataUrl;
      link.click();
    } catch (e) {
      console.error("Poster generation failed", e);
      alert("保存失败，可能由于部分浏览器权限限制。请点击确定后，直接截屏您的设备屏幕保留即可哦！");
    } finally {
      setGeneratingPoster(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-2 select-none font-sans">
      
      {/* 1. Header with Glow */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="text-center mb-6 md:mb-8"
      >
        <span className="inline-flex items-center gap-1 px-3 py-1 mb-3 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>报告已生成 // Diagnostic Completed</span>
        </span>
        <h1 className="text-2xl md:text-3.5xl font-extrabold text-gray-900 tracking-tight">
          <span className="text-gray-400 text-xs md:text-sm block font-semibold mb-1">
            诊断对象：<span className="text-blue-600 bg-blue-50/50 border border-blue-100 rounded-full px-2.5 py-0.5 font-bold ml-1">{nickname}</span>
          </span>
          赛博装机人格诊断报告
        </h1>
      </motion.div>

      {/* 2. Responsive Tab Switcher (Visible ONLY on mobile/tablet < 1024px) */}
      {isMobile && (
        <div className="flex bg-gray-200/50 p-1 rounded-2xl mb-5 max-w-sm mx-auto shadow-xs border border-gray-300/30">
          <button
            onClick={() => setActiveTab("PROFILE")}
            className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${
              activeTab === "PROFILE"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            🔮 赛博人格画像
          </button>
          <button
            onClick={() => setActiveTab("BUILD")}
            className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${
              activeTab === "BUILD"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            ⚡ 专属推荐配置
          </button>
        </div>
      )}

      {/* 3. Grid wrapper */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        
        {/* Left Column: Personality Card & Stats (7 cols) */}
        <div className={`lg:col-span-7 flex flex-col gap-6 lg:gap-8 ${isMobile && activeTab !== "PROFILE" ? "hidden" : "flex"}`}>
          
          {/* Main Personality Profile Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="glass-card p-5 md:p-8 relative"
          >
            <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-gray-100">
              <span className="text-[9px] md:text-[10px] font-bold tracking-wider px-2.5 py-0.5 bg-blue-50 text-blue-600 border border-blue-100/50 rounded-full uppercase">
                编码模型: {primaryCode}
              </span>
              <span className="text-[10px] md:text-xs font-medium text-gray-400">
                双重倾向: <span className="text-gray-700 font-semibold">{secondaryPersonality.name.split(" / ")[0]}</span>
              </span>
            </div>

            <div className="flex flex-col md:flex-row gap-5 items-center justify-between mb-4 md:mb-6">
              <div className="flex-1 w-full text-center md:text-left">
                <h2 className="text-xl md:text-3xl font-extrabold text-gray-900 mb-1 leading-tight">
                  【{primaryPersonality.name}】
                </h2>
                <p className="text-xs md:text-sm font-medium text-gray-500 mb-3 italic leading-relaxed">
                  “{primaryPersonality.tagline}”
                </p>

                {/* Keywords list */}
                <div className="flex flex-wrap justify-center md:justify-start gap-1.5">
                  {primaryPersonality.keywords.map((word, index) => (
                    <span
                      key={index}
                      className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-gray-100 text-gray-600 border border-gray-200/20"
                    >
                      #{word}
                    </span>
                  ))}
                </div>
              </div>
              
              {/* Dynamic Interactive Avatar box */}
              <div className="shrink-0 flex justify-center items-center drop-shadow-xl border border-gray-200/10 rounded-2xl bg-black/5 p-1 backdrop-blur-xs w-full max-w-[280px] md:max-w-xs">
                <CyberAvatar 
                  code={primaryCode} 
                  weights={weights} 
                  size="md" 
                  poseOverride={poseOverride} 
                  customQuote={customQuote} 
                />
              </div>
            </div>

            {/* 🎮 Dynamic Avatar Interactive Action Controller (Witty gestures & custom speaking quotes) */}
            <div className="border-t border-gray-100 pt-4.5 pb-2">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-3 text-center md:text-left">
                🎮 人格动作与气泡控制台 // Rig Action Controls
              </span>
              
              {/* 6 beautiful dynamic state toggle buttons */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 md:gap-2 mb-3.5">
                {[
                  { id: "pray", label: "🧘 祈祷", color: "hover:bg-amber-50 active:bg-amber-100 font-sans" },
                  { id: "finance", label: "￥ 省钱", color: "hover:bg-emerald-50 active:bg-emerald-100 font-sans" },
                  { id: "wavyheart", label: "💖 动心", color: "hover:bg-pink-50 active:bg-pink-100 font-sans" },
                  { id: "overclock", label: "⚡ 超频", color: "hover:bg-cyan-50 active:bg-cyan-100 font-sans" },
                  { id: "cardboard", label: "📦 鞋盒", color: "hover:bg-yellow-50 active:bg-yellow-100 font-sans" },
                  { id: "crossing", label: "🤝 自信", color: "hover:bg-blue-50 active:bg-blue-100 font-sans" }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setPoseOverride(item.id as any);
                      setCustomQuote(poseQuotes[item.id]);
                    }}
                    className={`py-2 text-[10px] sm:text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                      poseOverride === item.id 
                        ? "bg-blue-600 border-blue-600 text-white shadow-xs" 
                        : "bg-white border-gray-200 text-gray-700 " + item.color
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Real-time custom quote input block */}
              <div className="relative flex items-center gap-2">
                <input
                  type="text"
                  value={customQuote}
                  onChange={(e) => setCustomQuote(e.target.value)}
                  placeholder="✍️ 输入自定义说辞，同步生成分享卡片气泡..."
                  maxLength={28}
                  className="w-full bg-gray-50/50 border border-gray-200/80 rounded-xl px-3.5 py-2 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all placeholder-gray-400"
                />
                {customQuote && (
                  <button 
                    onClick={() => { setCustomQuote(""); setPoseOverride(undefined); }}
                    className="text-[10px] text-gray-400 font-bold absolute right-3 hover:text-gray-600"
                  >
                    重置
                  </button>
                )}
              </div>
            </div>

            {/* 🏅 4-Letter Personality Code Bento Display */}
            <div className="my-4 border-t border-b border-gray-100 py-4">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-2.5 text-center md:text-left">
                装机倾向性矩阵 // Hardware Affinity Matrix
              </span>
              
              {/* Refinement: Use grid-cols-2 on mobile, grid-cols-4 on PC to prevent heavy squeezing! */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                {/* D1: P (性能) vs B (性价比) */}
                <div className={`p-3 md:p-4 rounded-xl border flex flex-col items-center justify-center transition-all ${
                  d1 === "P" 
                    ? "bg-gradient-to-br from-blue-50/80 to-indigo-50/10 border-blue-200 text-blue-700" 
                    : "bg-gradient-to-br from-emerald-50/80 to-teal-50/10 border-emerald-200 text-emerald-700"
                }`}>
                  <span className="text-[8px] md:text-[9px] font-bold tracking-wider uppercase opacity-75">性能 / 预算</span>
                  <span className="text-3xl md:text-4.5xl font-black font-mono tracking-tighter my-1 text-center font-sans">
                    {d1}
                  </span>
                  <span className="text-[10px] font-extrabold text-center leading-tight truncate">
                    {d1 === "P" ? "P · 追求极致" : "B · 预算克星"}
                  </span>
                </div>

                {/* D2: R (颜值) vs S (静音) */}
                <div className={`p-3 md:p-4 rounded-xl border flex flex-col items-center justify-center transition-all ${
                  d2 === "R" 
                    ? "bg-gradient-to-br from-pink-50/80 to-purple-50/10 border-pink-200 text-pink-700" 
                    : "bg-gradient-to-br from-slate-100 to-zinc-200 border-zinc-200 text-zinc-700"
                }`}>
                  <span className="text-[8px] md:text-[9px] font-bold tracking-wider uppercase opacity-75">颜值 / 声噪</span>
                  <span className="text-3xl md:text-4.5xl font-black font-mono tracking-tighter my-1 text-center font-sans">
                    {d2}
                  </span>
                  <span className="text-[10px] font-extrabold text-center leading-tight truncate">
                    {d2 === "R" ? "R · 光污染狂" : "S · 极致死静"}
                  </span>
                </div>

                {/* D3: E (极客) vs D (整机) */}
                <div className={`p-3 md:p-4 rounded-xl border flex flex-col items-center justify-center transition-all ${
                  d3 === "E" 
                    ? "bg-gradient-to-br from-amber-50/80 to-orange-50/10 border-amber-200 text-amber-800" 
                    : "bg-gradient-to-br from-teal-50/80 to-blue-50/10 border-blue-200 text-blue-700"
                }`}>
                  <span className="text-[8px] md:text-[9px] font-bold tracking-wider uppercase opacity-75">折腾 / 整机</span>
                  <span className="text-3xl md:text-4.5xl font-black font-mono tracking-tighter my-1 text-center font-sans">
                    {d3}
                  </span>
                  <span className="text-[10px] font-extrabold text-center leading-tight truncate">
                    {d3 === "E" ? "E · 折腾极客" : "D · 免磨整机"}
                  </span>
                </div>

                {/* D4: F (追新) vs M (怀旧) */}
                <div className={`p-3 md:p-4 rounded-xl border flex flex-col items-center justify-center transition-all ${
                  d4 === "F" 
                    ? "bg-gradient-to-br from-violet-50/80 to-fuchsia-100/10 border-violet-200 text-violet-700" 
                    : "bg-gradient-to-br from-yellow-50/80 to-amber-50/10 border-yellow-250 text-yellow-800"
                }`}>
                  <span className="text-[8px] md:text-[9px] font-bold tracking-wider uppercase opacity-75">潮流 / 情怀</span>
                  <span className="text-3xl md:text-4.5xl font-black font-mono tracking-tighter my-1 text-center font-sans">
                    {d4}
                  </span>
                  <span className="text-[10px] font-extrabold text-center leading-tight truncate">
                    {d4 === "F" ? "F · 追新狂热" : "M · 经典旧白"}
                  </span>
                </div>
              </div>
            </div>

            {/* Roast Section */}
            <div className="border-t border-gray-100 pt-4.5">
              <h3 className="text-[10px] uppercase tracking-wider text-rose-600 mb-2.5 flex items-center gap-1 font-bold">
                <Flame className="w-4 h-4 shrink-0" />
                <span>扎心点评 // Roast Details</span>
              </h3>
              <p className="bg-rose-50/30 border border-rose-100 p-4 rounded-xl text-gray-800 text-sm leading-relaxed text-left">
                {primaryPersonality.roast}
              </p>
            </div>

            {/* Boss Quote Section */}
            <div className="border-t border-gray-100 mt-4.5 pt-4.5">
              <h3 className="text-[10px] uppercase tracking-wider text-gray-800 mb-2.2 flex items-center gap-1 font-bold">
                <Laugh className="w-4 h-4 text-violet-500 shrink-0" />
                <span>老板吐槽 // Vendor Quotes</span>
              </h3>
              <p className="text-gray-600 text-xs italic leading-relaxed text-left pl-3.5 border-l-4 border-blue-500 py-0.5 bg-blue-50/20 rounded-r-xl pr-3">
                “{primaryPersonality.bossRoast}”
              </p>
            </div>
          </motion.div>

          {/* Stats Dimension Graph Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="glass-card p-5 md:p-8"
          >
            <h3 className="text-[10px] uppercase tracking-widest text-gray-450 mb-4 flex items-center gap-2 font-bold">
              <Sparkles className="w-4.5 h-4.5 text-blue-500" />
              <span>多维倾向数据面板 // Hardware Affinities</span>
            </h3>

            {/* Radar Distribution Graph - Adjust padding inside chart so names don't crop */}
            <div className="w-full h-[260px] md:h-[300px] mb-6 bg-gray-50/40 rounded-xl border border-gray-100 flex items-center justify-center p-1 relative overflow-hidden select-none">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius={isMobile ? "55%" : "70%"} data={radarData}>
                  <defs>
                    <linearGradient id="colorRadar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.85}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.15}/>
                    </linearGradient>
                  </defs>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis 
                    dataKey="name" 
                    tick={{ fill: '#4b5563', fontSize: isMobile ? 8.2 : 10, fontWeight: 700 }} 
                  />
                  <PolarRadiusAxis tick={false} axisLine={false} />
                  <Radar 
                    name="属性得分" 
                    dataKey="value" 
                    stroke="#2563eb" 
                    fill="url(#colorRadar)" 
                    fillOpacity={0.5} 
                  />
                  <Tooltip content={<CustomTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* 4 detailed properties axis grids */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {/* D1: P vs B */}
              <div className="p-2.5 bg-blue-50/30 border border-blue-100 rounded-xl flex flex-col justify-between">
                <span className="text-[8px] text-gray-400 font-bold uppercase block mb-1">物理性能比重</span>
                <div className="flex flex-col gap-0.5 text-[11px]">
                  <div className={`flex items-center justify-between ${ratioPB >= 50 ? "text-blue-650 font-bold" : "text-gray-500"}`}>
                    <span>性能 P</span>
                    <span>{scoreP}分</span>
                  </div>
                  <div className={`flex items-center justify-between ${ratioPB < 50 ? "text-blue-650 font-bold" : "text-gray-500"}`}>
                    <span>性价比 B</span>
                    <span>{scoreB}分</span>
                  </div>
                </div>
              </div>

              {/* D2: R vs S */}
              <div className="p-2.5 bg-indigo-50/20 border border-indigo-105 rounded-xl flex flex-col justify-between">
                <span className="text-[8px] text-gray-400 font-bold uppercase block mb-1">主板氛围消噪</span>
                <div className="flex flex-col gap-0.5 text-[11px]">
                  <div className={`flex items-center justify-between ${ratioRS >= 50 ? "text-indigo-650 font-bold" : "text-gray-500"}`}>
                    <span>颜值 R</span>
                    <span>{scoreR}分</span>
                  </div>
                  <div className={`flex items-center justify-between ${ratioRS < 50 ? "text-indigo-650 font-bold" : "text-gray-500"}`}>
                    <span>静音 S</span>
                    <span>{scoreS}分</span>
                  </div>
                </div>
              </div>

              {/* D3: E vs D */}
              <div className="p-2.5 bg-violet-50/20 border border-violet-100 rounded-xl flex flex-col justify-between">
                <span className="text-[8px] text-gray-400 font-bold uppercase block mb-1">装机自主能动性</span>
                <div className="flex flex-col gap-0.5 text-[11px]">
                  <div className={`flex items-center justify-between ${ratioED >= 50 ? "text-violet-650 font-bold" : "text-gray-500"}`}>
                    <span>极客 E</span>
                    <span>{scoreE}分</span>
                  </div>
                  <div className={`flex items-center justify-between ${ratioED < 50 ? "text-violet-650 font-bold" : "text-gray-500"}`}>
                    <span>整机 D</span>
                    <span>{scoreD}分</span>
                  </div>
                </div>
              </div>

              {/* D4: F vs M */}
              <div className="p-2.5 bg-pink-50/20 border border-pink-100 rounded-xl flex flex-col justify-between">
                <span className="text-[8px] text-gray-400 font-bold uppercase block mb-1">潮流与经典怀旧</span>
                <div className="flex flex-col gap-0.5 text-[11px]">
                  <div className={`flex items-center justify-between ${ratioFM >= 50 ? "text-pink-650 font-bold" : "text-gray-500"}`}>
                    <span>追新 F</span>
                    <span>{scoreF}分</span>
                  </div>
                  <div className={`flex items-center justify-between ${ratioFM < 50 ? "text-pink-650 font-bold" : "text-gray-500"}`}>
                    <span>怀旧 M</span>
                    <span>{scoreM}分</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Hardware Build Recommendations (5 cols) */}
        <div className={`lg:col-span-5 flex flex-col gap-6 lg:gap-8 w-full ${isMobile && activeTab !== "BUILD" ? "hidden" : "flex"}`}>
          
          {/* Hardware Config Recommended Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="glass-card p-5 md:p-6 relative w-full"
          >
            {/* Header info badge */}
            <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-gray-100">
              <div>
                <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1.5 text-left">
                  <ShoppingCart className="w-4.5 h-4.5 text-blue-500" />
                  <span>定制推荐配置单 // Builds</span>
                </h3>
                <p className="text-[9px] text-gray-400 font-bold uppercase mt-0.5 text-left">
                  {liveConfig ? "⚡ AI 实时报价引擎已接入" : "☘️ 离线高精度诊断配单"}
                </p>
              </div>

              <span className="text-xs font-bold rounded-full px-3 py-1 bg-blue-600 text-white shadow-xs shrink-0">
                预算: {displayedConfig.totalBudget}
              </span>
            </div>

            {/* AI Real-time connection feedback */}
            {loadingLive && (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mb-3" />
                <p className="text-xs md:text-sm text-gray-655 font-bold animate-pulse max-w-xs">{loadingStatus}</p>
                <p className="text-[9px] text-gray-400 mt-2 font-mono tracking-widest">CONNECTING TO RIG SYSTEM...</p>
              </div>
            )}

            {!loadingLive && (
              <div className="flex flex-col gap-4">
                {/* Build highlights */}
                <div className="bg-blue-50/50 border border-blue-100 p-3.5 rounded-xl text-xs text-gray-700 leading-relaxed text-left">
                  <span className="font-bold text-blue-600 mr-1.5 text-[11px] block md:inline">■ 配单核心指南:</span>
                  {displayedConfig.highlight}
                </div>

                {/* Hardware items map */}
                <div className="divide-y divide-gray-150/60 pb-1">
                  {displayedConfig.items.map((item, id) => (
                    <div key={id} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3.5 text-xs">
                      <div className="w-14 shrink-0 font-bold text-gray-400 text-left uppercase text-[10px] pt-0.5">
                        {item.name}
                      </div>
                      <div className="text-left grow">
                        <p className="font-bold text-gray-950 text-sm leading-snug">{item.model}</p>
                        {item.desc && (
                          <p className="text-gray-400 mt-1 leading-relaxed text-xs">{item.desc}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Key matching warning banner */}
                {liveError === "API_KEY_NOT_FOUND" && (
                  <div className="mt-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs flex gap-2 items-start leading-relaxed text-left">
                    <BadgeInfo className="w-4.5 h-4.5 shrink-0 mt-0.5 text-amber-600" />
                    <div>
                      <p className="font-bold text-amber-900">装机行情连接：离线沙盒</p>
                      <p className="opacity-80">测评数据库完备且安全，推荐配置经多轮精细比对完美呈现，请放心使用！</p>
                    </div>
                  </div>
                )}

                {/* API live fetch retry */}
                {!liveConfig && !loadingLive && !liveError && (
                  <button
                    onClick={fetchLiveConfig}
                    className="mt-2.5 py-2.5 px-4 text-xs font-bold text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 animate-spin-reverse" />
                    <span>通过 AI 联网重新检索 2026 行行情报</span>
                  </button>
                )}
              </div>
            )}
          </motion.div>

          {/* Keep away dangerous configuration warning card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="p-5 bg-red-50/40 border border-red-100 rounded-2xl relative"
          >
            <h3 className="text-xs uppercase tracking-wider font-extrabold text-red-600 mb-2.5 flex items-center gap-1 text-left">
              <ShieldAlert className="w-4.5 h-4.5 text-red-500 shrink-0" />
              <span>一生之敌配置 // Keep Away List</span>
            </h3>
            
            <div className="flex flex-wrap gap-1.5 mb-3 text-left">
              {primaryPersonality.unsuitableConfig.items.map((it, idx) => (
                <span key={idx} className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-red-50 border border-red-150 text-red-700">
                  ⚠️ {it}
                </span>
              ))}
            </div>
            <p className="text-xs text-red-800/80 leading-relaxed text-left pl-3 border-l-2 border-red-300">
              {primaryPersonality.unsuitableConfig.roast}
            </p>
          </motion.div>

        </div>
      </div>

      {/* Responsive Help Alert: Suggesting screenshots for mobile devices to solve download block issues inside nested iframes */}
      <div className="mt-8 p-3 rounded-2xl bg-gray-100 border border-gray-200 text-gray-500 text-[11px] max-w-xl mx-auto flex gap-2 items-center leading-relaxed font-sans text-left">
        <Info className="w-4 h-4 shrink-0 text-blue-500" />
        <p>
          <strong>💡 提示:</strong> 如果您使用的是移动端极速浏览器或嵌套了特殊的沙箱容器，系统下载功能受限时，您可以直接<span className="text-gray-800 font-bold">按手机快捷键进行全局截屏</span>，也能完美保留高清的诊断结论与装机单！
        </p>
      </div>

      {/* Outer Button CTA controls */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="mt-6 md:mt-10 flex flex-col sm:flex-row gap-3 items-center justify-center w-full max-w-sm sm:max-w-md mx-auto"
      >
        <button
          onClick={downloadPoster}
          disabled={generatingPoster}
          className="w-full apple-button-primary py-3.5 px-6 text-sm font-bold flex items-center justify-center gap-2.5 cursor-pointer shadow-md shadow-blue-500/10"
        >
          {generatingPoster ? (
            <>
              <RefreshCw className="w-4.5 h-4.5 animate-spin" />
              <span>正在打包诊断证书...</span>
            </>
          ) : (
            <>
              <Download className="w-4.5 h-4.5 shrink-0" />
              <span>保存诊断报告 // Save Poster</span>
            </>
          )}
        </button>

        <button
          onClick={onRestart}
          className="w-full apple-button-secondary py-3.5 px-6 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4 shrink-0" />
          <span>重新进行诊断测试</span>
        </button>
      </motion.div>


      {/* ====================================================================== */}
      {/* HIDDEN HD CANVAS SOURCE ELEMENT (EXPORTED APPLE MOOD POSTER DRAWING BOARD) */}
      {/* ====================================================================== */}
      <div className="absolute top-[-9999px] left-[-9999px] pointer-events-none">
        <div
          id="share-poster-card"
          className="hidden w-[460px] bg-gradient-to-br from-[#ececee] via-[#e2e2e5] to-[#d4d4d8] p-8 rounded-[40px] border border-gray-300/95 relative flex-col gap-6 text-[#1d1d1f] font-sans select-none shadow-2xl"
        >
          {/* Ambient desktop lighting gradients */}
          <div className="absolute top-0 right-0 w-44 h-44 bg-blue-200/40 rounded-full blur-[50px] opacity-65 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-52 h-52 bg-indigo-200/30 rounded-full blur-[60px] opacity-65 pointer-events-none" />

          {/* Core Hardware Canvas Glass Window (Mocking macOS Desktop Application UI) */}
          <div className="bg-white/95 backdrop-blur-md rounded-[28px] p-6 border border-white/90 shadow-xl relative flex flex-col gap-5 overflow-hidden">
            
            {/* 1. Window Header / macOS Traffic-Light Dot System */}
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-1">
              <div className="flex gap-2 shrink-0">
                <span className="w-3 h-3 rounded-full bg-[#ff5f56] border border-[#e0443e]" />
                <span className="w-3 h-3 rounded-full bg-[#ffbd2e] border border-[#dea123]" />
                <span className="w-3 h-3 rounded-full bg-[#27c93f] border border-[#1aab2f]" />
              </div>
              <span className="text-[9px] font-extrabold text-gray-400 tracking-widest uppercase font-mono">
                DIAGNOSTIC_REPORT.APP
              </span>
              <div className="w-[45px]" />
            </div>

            {/* 2. Top Banner Label */}
            <div className="text-center pb-1 z-10">
              <span className="text-[9px] uppercase bg-blue-600 text-white rounded-full px-3.5 py-1 font-bold tracking-wider inline-block shadow-sm">
                 装机人格诊断实验室 // CYBER RIG INDICATOR
              </span>
              <h2 className="text-xl font-extrabold text-gray-900 mt-3 tracking-tight">电脑装机人格诊断书</h2>
              <div className="text-xs mt-1 text-gray-500 font-semibold">
                诊断对象: <span className="text-blue-600 bg-blue-50/60 border border-blue-100 rounded-full px-2.5 py-0.5 font-bold ml-1">{nickname}</span>
              </div>
            </div>

            {/* 3. Core Personality Classification Card */}
            <div className="p-4 border border-gray-200/55 bg-gray-50/50 rounded-2xl z-10">
              <div className="text-[9px] text-blue-600 font-extrabold uppercase tracking-widest mb-1.5 text-left">
                &gt; 人格类型倾向分析 ({primaryCode})
              </div>
              <h3 className="text-base font-extrabold text-gray-900 mb-1 text-left">【{primaryPersonality.name}】</h3>
              <p className="text-[11px] text-gray-500 leading-relaxed italic text-left font-semibold">
                “{primaryPersonality.tagline}”
              </p>
            </div>

            {/* 🏅 Poster 4-Letter Personality Code Bento Display */}
            <div className="grid grid-cols-4 gap-2 z-10 px-0.5">
              <div className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center ${
                d1 === "P" ? "bg-blue-50/80 border-blue-200 text-blue-700" : "bg-emerald-50/80 border-emerald-200 text-emerald-700"
              }`}>
                <span className="text-[7px] font-bold uppercase tracking-wider opacity-75 leading-none">性能/预算</span>
                <span className="text-lg font-black font-mono tracking-tighter my-0.5">{d1}</span>
                <span className="text-[7.5px] font-bold leading-none truncate max-w-full">{d1 === "P" ? "追求极致" : "预算克星"}</span>
              </div>
              
              <div className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center ${
                d2 === "R" ? "bg-pink-50/80 border-pink-200 text-pink-700" : "bg-zinc-50 border-zinc-200 text-zinc-700"
              }`}>
                <span className="text-[7px] font-bold uppercase tracking-wider opacity-75 leading-none">颜值/声噪</span>
                <span className="text-lg font-black font-mono tracking-tighter my-0.5">{d2}</span>
                <span className="text-[7.5px] font-bold leading-none truncate max-w-full">{d2 === "R" ? "光污染狂" : "极致死静"}</span>
              </div>
              
              <div className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center ${
                d3 === "E" ? "bg-amber-50/80 border-amber-200 text-amber-805" : "bg-teal-50/80 border-teal-200 text-teal-700"
              }`}>
                <span className="text-[7px] font-bold uppercase tracking-wider opacity-75 leading-none">折腾/整机</span>
                <span className="text-lg font-black font-mono tracking-tighter my-0.5">{d3}</span>
                <span className="text-[7.5px] font-bold leading-none truncate max-w-full">{d3 === "E" ? "折腾极客" : "免磨整机"}</span>
              </div>
              
              <div className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center ${
                d4 === "F" ? "bg-purple-50/80 border-purple-200 text-purple-700" : "bg-yellow-50/80 border-yellow-205 text-yellow-808"
              }`}>
                <span className="text-[7px] font-bold uppercase tracking-wider opacity-75 leading-none">潮流/情怀</span>
                <span className="text-lg font-black font-mono tracking-tighter my-0.5">{d4}</span>
                <span className="text-[7.5px] font-bold leading-none truncate max-w-full">{d4 === "F" ? "追新狂热" : "经典旧白"}</span>
              </div>
            </div>

            {/* 4. Display Core Avatar with synced action toggles */}
            <div className="flex items-center justify-center py-2.5 z-10">
              <div className="border border-gray-200 rounded-3xl p-1 bg-white shadow-md">
                <CyberAvatar 
                  code={primaryCode} 
                  weights={weights} 
                  size="md" 
                  poseOverride={poseOverride} 
                  customQuote={customQuote} 
                />
              </div>
            </div>

            {/* 5. Recharts Radar chart (Polished design for image capture rendering) */}
            <div className="flex flex-col gap-3 p-4 border border-gray-200/50 bg-gray-50/30 rounded-2xl z-10">
              <h4 className="text-[9px] uppercase text-gray-400 font-extrabold tracking-wider flex items-center justify-between">
                <span>五维属性倾向定位雷达图</span>
                <span className="text-gray-500 font-mono">AXIS ACCURACY</span>
              </h4>

              <div className="w-full h-[180px] flex items-center justify-center p-1 bg-white border border-gray-100 rounded-xl overflow-hidden shadow-xs">
                {/* Fixed sizing inside captured image to ensure pixel-perfect rendering */}
                <RadarChart width={340} height={176} cx="50%" cy="50%" outerRadius="62%" data={radarData}>
                  <defs>
                    <linearGradient id="colorRadarPoster" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.15}/>
                    </linearGradient>
                  </defs>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis 
                    dataKey="name" 
                    tick={{ fill: '#4b5563', fontSize: 7, fontWeight: 700 }} 
                  />
                  <PolarRadiusAxis tick={false} axisLine={false} />
                  <Radar 
                    name="得分" 
                    dataKey="value" 
                    stroke="#2563eb" 
                    fill="url(#colorRadarPoster)" 
                    fillOpacity={0.45} 
                    isAnimationActive={false}
                  />
                </RadarChart>
              </div>
              
              {/* Detailed metrics matching the radar facets */}
              <div className="grid grid-cols-4 gap-2 mt-1 text-[9px] text-center">
                <div className="bg-gray-100 rounded-md p-1 border border-gray-200/30">
                  <span className="block text-gray-400 text-[7px] font-bold">性能/性价比</span>
                  <span className="font-extrabold text-blue-600">{ratioPB}% : {100 - ratioPB}%</span>
                </div>
                <div className="bg-gray-100 rounded-md p-1 border border-gray-200/30">
                  <span className="block text-gray-400 text-[7px] font-bold">颜值/吸噪度</span>
                  <span className="font-extrabold text-indigo-600">{ratioRS}% : {100 - ratioRS}%</span>
                </div>
                <div className="bg-gray-100 rounded-md p-1 border border-gray-200/30">
                  <span className="block text-gray-400 text-[7px] font-bold">折腾度/整机型</span>
                  <span className="font-extrabold text-violet-600">{ratioED}% : {100 - ratioED}%</span>
                </div>
                <div className="bg-gray-100 rounded-md p-1 border border-gray-200/30">
                  <span className="block text-gray-400 text-[7px] font-bold">潮玩度/时代风</span>
                  <span className="font-extrabold text-pink-600">{ratioFM}% : {100 - ratioFM}%</span>
                </div>
              </div>
            </div>

            {/* 6. Hardware Recommendations Block */}
            <div className="flex flex-col gap-3.5 p-4 border border-gray-200/50 bg-white rounded-2xl shadow-xs z-10 text-left">
              <div className="flex items-center justify-between pb-1.5 border-b border-gray-100">
                <span className="text-[10px] uppercase text-gray-400 font-bold tracking-wider">专属诊断装机匹配单</span>
                <span className="text-xs font-bold bg-blue-600 text-white rounded-full px-2.5 py-0.5">{displayedConfig.totalBudget}</span>
              </div>
              
              <div className="flex flex-col gap-2 text-xs">
                {displayedConfig.items.slice(0, 5).map((it, idx) => (
                  <div key={idx} className="flex items-start justify-between gap-3 border-b border-dashed border-gray-100 pb-1.5 last:border-0 last:pb-0">
                    <span className="text-gray-400 text-[9px] font-bold shrink-0 font-mono">{it.name}:</span>
                    <span className="text-gray-800 text-right font-bold truncate leading-snug">{it.model}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 7. Spicy Roast Commentary */}
            <div className="text-[10px] text-gray-650 leading-relaxed border-l-3 border-blue-500 pl-3 italic z-10 py-1 bg-gray-50/60 rounded-r-lg font-semibold text-left">
              “{primaryPersonality.roast.substring(0, 95)}...”
            </div>

            {/* 8. Window Footer Area */}
            <div className="flex items-center justify-between mt-1 pt-3.5 border-t border-gray-100 z-10">
              <div className="text-left">
                <p className="text-xs font-black text-gray-800 tracking-wide">扫描进入 电脑装机人格诊断</p>
                <p className="text-[9px] text-gray-400 mt-1 font-mono">https://ai.studio/build</p>
              </div>
              
              <div className="w-12 h-12 bg-white rounded-xl p-1.5 border border-gray-250 shrink-0 flex items-center justify-center shadow-xs">
                <div className="grid grid-cols-4 gap-0.5 w-full h-full opacity-80">
                  <div className="bg-gray-800 col-span-2"></div>
                  <div className="bg-transparent"></div>
                  <div className="bg-gray-800"></div>
                  <div className="bg-gray-800"></div>
                  <div className="bg-transparent col-span-2"></div>
                  <div className="bg-gray-800"></div>
                  <div className="bg-gray-800 col-span-2"></div>
                  <div className="bg-transparent"></div>
                  <div className="bg-gray-800"></div>
                </div>
              </div>
            </div>

          </div>

          {/* 9. Premium Outer Desktop Mockup Studio Footer */}
          <div className="flex items-center justify-between px-2 text-[#4b5563] text-[9px] font-bold font-mono tracking-widest uppercase">
            <span className="flex items-center gap-1">
               DIAGNOSTIC STUDIO // APPLE HIGH RES
            </span>
            <span className="opacity-75">
              LABORATORY REPORT
            </span>
          </div>

        </div>
      </div>

    </div>
  );
}
