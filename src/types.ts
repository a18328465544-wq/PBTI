/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AnswerWeights {
  P?: number; // Performance 性能
  B?: number; // Budget 性价比
  R?: number; // RGB 灯效
  S?: number; // Silent 静音
  E?: number; // Expert 动手DIY
  D?: number; // Direct 整机伸手
  F?: number; // Futuristic 前沿追新
  M?: number; // Memory 怀旧/情怀垃圾佬
}

export interface AnswerOption {
  text: string;
  weights: AnswerWeights;
  snarkyComment?: string; // 选了这个选项后的小吐槽
}

export interface Question {
  id: number;
  text: string;
  category: "PB" | "RS" | "ED" | "FM"; // 控制题目相关的四个维度
  options: AnswerOption[];
}

export interface PCConfigItem {
  name: string;      // 例如: CPU
  model: string;     // 例如: Intel Core Ultra 7 265K
  desc?: string;     // 吐槽或推荐理由
}

export interface PCConfig {
  title: string;
  totalBudget: string;
  items: PCConfigItem[];
  highlight: string; // 亮眼特色
}

export interface Personality {
  code: string;       // e.g. "PREF", "BSEM"
  name: string;       // 人格名称 (e.g. "终极垃圾佬 / 图拉丁吧吧主")
  tagline: string;    // 一句话标语 (e.g. "三千预算入卡吧，能亮就行，要什么机箱？")
  keywords: string[]; // 关键词 (e.g. ["精打细算", "鞋盒机箱", "垃圾佬魂"])
  roast: string;      // 扎心点评
  bossRoast: string;  // 电脑城老板/咸鱼买家吐槽
  suitableConfig: PCConfig; // 适合配置
  unsuitableConfig: {
    title: string;
    items: string[];
    roast: string;
  };
  compatability: {
    bestMatch: string; // 最佳死党 code
    worstEnemy: string; // 一生之敌 code
  };
  colorTheme: string; // Tailwind colors (e.g., 'cyan', 'rose', 'amber')
}
