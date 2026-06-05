/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Cpu, Zap, CircleAlert } from "lucide-react";
import { motion } from "motion/react";

interface HomeViewProps {
  onStart: (nickname: string) => void;
}

export default function HomeView({ onStart }: HomeViewProps) {
  const [nickname, setNickname] = useState("");
  const [errorString, setErrorString] = useState("");

  const placeholders = [
    "卡吧钉子户",
    "机箱终结者",
    "咸鱼理财大师",
    "拼多多凑券狂魔",
    "ROG死忠粉",
    "华南金牌老友",
    "小白装机手"
  ];

  // Pick a single stable placeholder
  const [stablePlaceholder] = useState(() =>
    placeholders[Math.floor(Math.random() * placeholders.length)]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = nickname.trim() || stablePlaceholder;
    if (finalName.length > 12) {
      setErrorString("昵称不要超过12个字哦，硬盘装不下啦！");
      return;
    }
    onStart(finalName);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[65vh] px-4 py-6 select-none relative">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg text-center z-10"
      >
        {/* Header Icon / Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-6 rounded-full bg-white/80 border border-gray-200/60 shadow-xs text-xs text-gray-600 font-sans tracking-wide font-medium">
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          <span>PBTI 电脑装机玩家人格测试仪 // v1.0</span>
        </div>

        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-gray-900 font-sans leading-tight">
          <span className="font-mono text-sm uppercase tracking-widest text-blue-600 font-extrabold block mb-2">
            PBTI / PC Builder Type Indicator
          </span>
          赛博 <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">装机人格</span> 诊断书
        </h1>

        <p className="text-gray-500 text-sm md:text-base leading-relaxed mb-8 max-w-sm mx-auto font-sans">
          解码你的隐藏玩家基因：究竟是极致信仰的 <span className="text-gray-900 font-semibold">曜石暴君</span> 还是自嘲极简的顶级 <span className="text-gray-900 font-semibold">垃圾佬</span>？通过 24 道灵魂敲击，为你生成 2026 专属报价单。
        </p>

        {/* Name input card (Apple glass style) */}
        <form onSubmit={handleSubmit} className="glass-card p-6 md:p-8 relative">
          <div className="text-left mb-6">
            <label id="nickname-label" className="block text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-2.5 ml-1">
              请输入你的诊断代号 // Nickname
            </label>
            <div className="relative">
              <input
                type="text"
                aria-labelledby="nickname-label"
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  if (errorString) setErrorString("");
                }}
                placeholder={stablePlaceholder}
                className="w-full bg-gray-50/50 border border-gray-200/80 rounded-2xl px-5 py-4 text-gray-800 font-sans text-center text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all placeholder-gray-400/70"
              />
              <Cpu className="absolute w-4.5 h-4.5 text-gray-400 right-5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {errorString ? (
              <p className="text-xs text-rose-500 mt-2 font-medium flex items-center gap-1 pl-1">
                <CircleAlert className="w-3.5 h-3.5 text-rose-400" />
                {errorString}
              </p>
            ) : (
              <p className="text-xs text-gray-400 mt-2.5 text-center font-sans">
                留空默认：<span className="text-gray-700 font-semibold">{stablePlaceholder}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full apple-button-primary py-4 px-6 text-base font-semibold flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-blue-500/10"
          >
            <span>开启诊断倾向测评</span>
          </button>
        </form>

        {/* Minimal hardware compliance flags */}
        <div className="mt-8 flex items-center justify-center gap-4 text-xs font-sans text-gray-400">
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-gray-300 rounded-full"></span>
            <span>24项倾向轴</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-gray-300 rounded-full"></span>
            <span>实时AI配单</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
            <span>离线预置配单双合一</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
