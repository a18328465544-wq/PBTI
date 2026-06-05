/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Question, AnswerOption } from "../types";
import { ChevronLeft, Volume2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface QuestionViewProps {
  questions: Question[];
  currentIndex: number;
  onSelectOption: (option: AnswerOption) => void;
  onPrev: () => void;
}

export default function QuestionView({
  questions,
  currentIndex,
  onSelectOption,
  onPrev
}: QuestionViewProps) {
  const currentQuestion = questions[currentIndex];
  const [selectedLocalIndex, setSelectedLocalIndex] = useState<number | null>(null);
  const [shownComment, setShownComment] = useState<string | null>(null);

  useEffect(() => {
    setSelectedLocalIndex(null);
    setShownComment(null);
  }, [currentIndex]);

  const handleOptionClick = (idx: number, option: AnswerOption) => {
    if (selectedLocalIndex !== null) return;
    setSelectedLocalIndex(idx);
    
    if (option.snarkyComment) {
      setShownComment(option.snarkyComment);
    }

    setTimeout(() => {
      onSelectOption(option);
    }, 850);
  };

  const progressPercent = Math.round(((currentIndex + 1) / questions.length) * 100);

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-2 select-none relative">
      {/* Quiz Progress & Navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onPrev}
          disabled={currentIndex === 0}
          className={`flex items-center gap-1 text-sm font-semibold py-2 px-4 rounded-full transition-all cursor-pointer ${
            currentIndex === 0
              ? "opacity-0 pointer-events-none"
              : "text-gray-500 hover:text-gray-900 bg-gray-100 hover:bg-gray-200"
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          <span>返回上一步</span>
        </button>

        <span className="text-xs font-semibold tracking-wider text-gray-500 bg-white border border-gray-200/80 rounded-full px-4 py-1.5 shadow-xs">
          第 {currentIndex + 1} 题 / 共 {questions.length} 题
        </span>
      </div>

      {/* Progress Bar Container */}
      <div className="w-full bg-gray-200/80 rounded-full h-2.5 overflow-hidden mb-8 relative">
        <motion.div
          className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full"
          initial={{ width: `${((currentIndex) / questions.length) * 100}%` }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="w-full"
        >
          <div className="glass-card p-6 md:p-8 mb-6 relative">
            <span className="absolute top-4 right-4 text-[10px] font-bold tracking-wider uppercase bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full border border-blue-100">
              维度: {currentQuestion.category}
            </span>

            <h2 className="text-xl md:text-2xl font-bold text-gray-900 leading-snug pr-20 flex gap-2">
              <span className="text-blue-500">Q{currentQuestion.id}.</span> 
              <span>{currentQuestion.text}</span>
            </h2>
          </div>

          {/* Answer choices Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedLocalIndex === idx;
              const isAnySelected = selectedLocalIndex !== null;

              return (
                <button
                  key={idx}
                  onClick={() => handleOptionClick(idx, option)}
                  disabled={isAnySelected}
                  className={`border p-6 text-left transition-all rounded-2xl flex flex-col group relative cursor-pointer ${
                    isSelected
                      ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10"
                      : isAnySelected
                      ? "bg-white/40 border-gray-100 text-gray-300 scale-[0.98] opacity-50"
                      : "bg-white border-gray-200/80 text-gray-800 hover:border-blue-500 hover:bg-neutral-50/50 shadow-xs"
                  }`}
                >
                  <span className="w-full flex items-center justify-between mb-4">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border transition-colors ${
                      isSelected
                        ? "bg-white/20 border-white text-white"
                        : "bg-gray-50 border-gray-200 text-gray-600 group-hover:bg-blue-50 group-hover:border-blue-300 group-hover:text-blue-600"
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className={`text-[10px] font-semibold uppercase tracking-wider rounded-md px-2 py-0.5 border ${
                      isSelected
                        ? "bg-white/25 border-white/30 text-white"
                        : "bg-gray-50 border-gray-200 text-gray-400 group-hover:border-blue-200 group-hover:text-blue-500"
                    }`}>
                      {isSelected ? "已选择" : "点击选择"}
                    </span>
                  </span>
                  
                  <span className="text-base font-semibold leading-snug tracking-wide">{option.text}</span>
                </button>
              );
            })}
          </div>

          {/* Funny Instant Comments */}
          <div className="min-h-[5rem] flex items-center justify-center relative">
            <AnimatePresence>
              {shownComment && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="px-5 py-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-sm font-medium text-center flex items-center justify-center gap-3 max-w-xl shadow-xs"
                >
                  <Volume2 className="w-4.5 h-4.5 shrink-0 text-amber-600 animate-bounce" />
                  <span className="tracking-wide">装机吐槽：{shownComment}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
