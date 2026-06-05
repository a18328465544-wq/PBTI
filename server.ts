/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy loading of Gemini client to prevent crash if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not defined in environment variables.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Full-stack API endpoint to fetch up-to-date recommended builds with search grounding
app.post("/api/get-realtime-config", async (req, res) => {
  try {
    const { code, name, tagline, roast, nickname, answersSummary } = req.body;

    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("GEMINI_API_KEY is missing. Falling back to local offline specs.");
      return res.status(400).json({
        error: "GEMINI_API_KEY_MISSING",
        message: "管理员尚未配置 API 密钥，请在后台 Secrets 设置。现已启用本地离线版最新配置！"
      });
    }

    const ai = getGeminiClient();

    const systemPrompt = `你是一个资深的电脑装机极客和顶级装机人格毒舌/神级吐槽分析师。
目前是 2026 年（必须基于 2026 年最前沿科技推荐）。
请你针对以下的用户信息和装机人格，实时通过 Google Search 联网搜索当前 2026 年最新、最火热的电脑配件型号、价格、产品和装机创意搭配，必须推荐 NVIDIA 50系列显卡 (RTX 5090/5080/5070/5060等) 或最新的 AMD/Intel CPU 系列（如 AMD Ryzen 9000 系列、最火热爆款 Ryzen 7 9800X3D，以及 Intel Arrow Lake / Intel Core Ultra 200S 系列例如 Core Ultra 9 285K/Ultra 7 265K/Ultra 5 245K 等），并融入目前国内各种极其生动、有梗（比如：
- RTX 5090 重达 4 公斤，体积堪比小柯基狗，买电暖器送显卡，烤机如同室内桑拿、主板和线材默默流泪；
- 9800X3D 是“理财理到机箱里”，黄牛炒到没谱，游戏帧率高到显示器自适应冒烟，极其难买；
- Intel Core Ultra 9 285K “打卡生产力，游戏奇妙倒退”，能效惊人让电表走得安详，但高贵的 LGA1851 接口又是一笔主板智商税；
- 16G 显存的 RTX 5080 展现老黄精湛“刀法”，砍到位宽仅存体面，买不起5090的最终归宿；
- 垃圾佬黑话如“神光同步大停电”、“拼多多神券防身”、“鞋盒才是主板最终的宿命”、“金手指橡皮擦大法永放光芒”、“华南金牌一声啸，小区停电我知道”、“主板：我真的在超载运载”等）来进行神级毒舌吐槽。

用户昵称：${nickname || "神秘玩家"}
装机人格：${name} (${tagline})
人格点评：${roast}
用户答题倾向摘要：${answersSummary || "无"}

请搜索 2026 年或当前最新款的硬件数据，并推荐以下核心配件：
1. CPU
2. 主板
3. 显卡
4. 内存
5. 硬盘 (SSD)
6. 散热器
7. 机箱
8. 电源

你需要以 JSON 格式返回配置单，确保内容绝对符合以下 JSON 格式。
【重要】：不要在你的回复中包裹任何 markdown 格式的 \`\`\`json 标记，只需返回原生的纯 JSON 字符串！确保它是可被直接 JSON.parse() 的完美 JSON 格式。
JSON结构：
{
  "title": "基于 ${name} 人格的 2026 实时联网配置方案",
  "totalBudget": "价格区间（如 ￥6,800 / ￥35,000）",
  "highlight": "一句话神级吐槽/神级亮点总结，要求极幽默、带硬件梗",
  "items": [
    { "name": "CPU", "model": "2026最新CPU型号（如 Ryzen 7 9800X3D / Core Ultra 9 285K）", "desc": "推荐原因（针对该硬件的梗和对该人格的深度幽默吐槽）" },
    { "name": "主板", "model": "2026最新匹配型号（如 ROG Z890 EXTREME / X870E 挑战者）", "desc": "针对主板堆料、接口、或溢价的幽默吐槽" },
    { "name": "显卡", "model": "2026最新显卡型号（如 RTX 5090 / RTX 5080 / RTX 5070 / RTX 5060）", "desc": "精辟幽默吐槽显存、位宽、黄老板刀法、体积、烤机温度或黄牛加价" },
    { "name": "内存", "model": "最新型号", "desc": "推荐原因及吐槽（如灯条闪瞎眼、极限超频、丐中丐）" },
    { "name": "硬盘", "model": "最新型号", "desc": "推荐原因及吐槽（如温度太高能摊鸡蛋、存满Steam冷备游戏）" },
    { "name": "散热", "model": "最新型号", "desc": "推荐原因及吐槽（如表情包高清屏水冷、猫头鹰静音、被动直升机发飙）" },
    { "name": "机箱", "model": "最新型号", "desc": "推荐原因及吐槽（如吸风海景房、厚隔音大黑板砖盒子、生锈鞋盒）" },
    { "name": "电源", "model": "最新型号", "desc": "推荐原因及吐槽（如核动力超载电源、小区停电制造器、铜牌不炸机就是福）" }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: "请为我生成 2026 最新装机配置推荐表",
      config: {
        systemInstruction: systemPrompt,
        tools: [{ googleSearch: {} }],
        temperature: 0.7,
      },
    });

    let textResponse = response.text || "";
    
    // Clean up response text if markdown is somehow included
    textResponse = textResponse.trim();
    if (textResponse.startsWith("```json")) {
      textResponse = textResponse.replace(/^```json/, "").replace(/```$/, "").trim();
    } else if (textResponse.startsWith("```")) {
      textResponse = textResponse.replace(/^```/, "").replace(/```$/, "").trim();
    }

    try {
      const jsonParsed = JSON.parse(textResponse);
      return res.json({ success: true, config: jsonParsed });
    } catch (parseError) {
      console.error("JSON parsing error from Gemini format response:", textResponse);
      // If parsing fails, try to return a custom extracted format or throw
      throw new Error("Unable to parse Gemini output into correct JSON format.");
    }

  } catch (error: any) {
    console.error("Gemini Realtime API error:", error);
    return res.status(500).json({
      success: false,
      error: "API_ERROR",
      message: error.message || "实时联网检索配置失败，请尝试刷新重试或采用离线默认配置。"
    });
  }
});

// Vite server in development mode, static service in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite dev middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server successfully running at http://localhost:${PORT}`);
  });
}

startServer();
