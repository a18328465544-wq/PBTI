/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import HomeView from "./components/HomeView";
import QuestionView from "./components/QuestionView";
import ResultView from "./components/ResultView";
import { Question, AnswerOption, AnswerWeights } from "./types";
import { QUESTIONS } from "./data";
import { Cpu, Github, Wrench, RefreshCw, Layers } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

type QuizStep = "HOME" | "QUIZ" | "RESULT";

export default function App() {
  const [step, setStep] = useState<QuizStep>("HOME");
  const [nickname, setNickname] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Weights accumulator state
  const [weights, setWeights] = useState<AnswerWeights>({
    P: 0, B: 0, R: 0, S: 0, E: 0, D: 0, F: 0, M: 0
  });

  // History stack matching each step so clicking 'previous' allows flawless subtraction
  const [historyStack, setHistoryStack] = useState<AnswerWeights[]>([]);

  const handleStart = (name: string) => {
    setNickname(name);
    setCurrentIndex(0);
    setWeights({ P: 0, B: 0, R: 0, S: 0, E: 0, D: 0, F: 0, M: 0 });
    setHistoryStack([]);
    setStep("QUIZ");
  };

  const handleSelectOption = (option: AnswerOption) => {
    // 1. Push current action onto history stack
    setHistoryStack((prev) => [...prev, option.weights]);

    // 2. Accumulate weights
    setWeights((prev) => {
      const updated = { ...prev };
      Object.entries(option.weights).forEach(([key, val]) => {
        const k = key as keyof AnswerWeights;
        updated[k] = (updated[k] || 0) + (val || 0);
      });
      return updated;
    });

    // 3. Move next or finish
    if (currentIndex < QUESTIONS.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setStep("RESULT");
    }
  };

  const handlePrev = () => {
    if (currentIndex === 0) return;

    // Grab the last weights from stack and subtract them to roll back safely
    const previousWeights = historyStack[historyStack.length - 1];
    if (previousWeights) {
      setWeights((prev) => {
        const reverted = { ...prev };
        Object.entries(previousWeights).forEach(([key, val]) => {
          const k = key as keyof AnswerWeights;
          const numericVal = val as number | undefined;
          reverted[k] = Math.max(0, (reverted[k] || 0) - (numericVal || 0));
        });
        return reverted;
      });
      setHistoryStack((prev) => prev.slice(0, -1));
    }

    setCurrentIndex((prev) => prev - 1);
  };

  const handleRestart = () => {
    setStep("HOME");
    setNickname("");
    setCurrentIndex(0);
    setWeights({ P: 0, B: 0, R: 0, S: 0, E: 0, D: 0, F: 0, M: 0 });
    setHistoryStack([]);
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] font-sans flex flex-col justify-between relative p-4 md:p-8 selection:bg-[#0071e3]/20 selection:text-[#1d1d1f]">
      {/* Visual ambient gradients for Apple finish */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-sky-200/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[600px] h-[600px] bg-purple-200/20 rounded-full blur-[150px] pointer-events-none" />

      {/* Header bar */}
      <header className="w-full max-w-7xl mx-auto pb-5 flex flex-col sm:flex-row gap-4 items-center justify-between border-b border-gray-200/80 z-10">
        <a href="/" onClick={(e) => { e.preventDefault(); handleRestart(); }} className="flex items-center gap-2.5 group cursor-pointer">
          <div className="bg-black text-white p-2.5 rounded-xl transition-transform duration-300 group-hover:scale-105 group-hover:rotate-1 shadow-md shadow-black/5">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-extrabold text-base md:text-lg tracking-tight text-gray-900 flex items-center gap-1.5 leading-none">
              装机人格实验室
            </div>
            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold font-sans">
              Hardware Engine v2026
            </span>
          </div>
        </a>

        {/* Status indicators */}
        <div className="flex items-center gap-4 text-xs font-sans">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white/80 rounded-full border border-gray-200/60 shadow-xs">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            <span className="text-gray-500 font-medium">
              {step === "HOME" ? "系统就绪" : step === "QUIZ" ? `诊断中 ${currentIndex + 1}/${QUESTIONS.length}` : "诊断完成"}
            </span>
          </div>
        </div>
      </header>

      {/* Main interactive center stage */}
      <main className="flex-grow flex items-center justify-center z-10 w-full relative my-6 md:my-10">
        <AnimatePresence mode="wait">
          {step === "HOME" && (
            <motion.div
              key="home"
              className="w-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <HomeView onStart={handleStart} />
            </motion.div>
          )}

          {step === "QUIZ" && (
            <motion.div
              key="quiz"
              className="w-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <QuestionView
                questions={QUESTIONS}
                currentIndex={currentIndex}
                onSelectOption={handleSelectOption}
                onPrev={handlePrev}
              />
            </motion.div>
          )}

          {step === "RESULT" && (
            <motion.div
              key="result"
              className="w-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <ResultView
                nickname={nickname}
                weights={weights}
                onRestart={handleRestart}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Elegant minimalist Apple-styled footer */}
      <footer className="w-full max-w-7xl mx-auto pt-5 border-t border-gray-200/50 text-xs text-gray-400 font-sans flex flex-col sm:flex-row items-center justify-between gap-4 z-10">
        <div className="flex gap-6 items-center">
          <div className="flex items-center gap-1">
            <span className="font-semibold text-gray-600">装机人格诊断系统</span>
            <span className="text-gray-300">|</span>
            <span>2026.06 联网增强版</span>
          </div>
          <div className="hidden md:block">
            <span>数据由 深度检索与离线库 双模驱动</span>
          </div>
        </div>
        <div className="flex items-center gap-5 text-gray-500">
          <span>© Apple Core Design Inc.</span>
        </div>
      </footer>
    </div>
  );
}
