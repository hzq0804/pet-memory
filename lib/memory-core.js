/**
 * pet-memory v2 —— 纯 ESM 记忆核心（与 dsh 运行时解耦）
 *
 * 本文件不 import 任何 @deepseek-ai/* 或 dsh 运行时模块，只依赖 node: 内置模块，
 * 可在无 dsh 宿主的纯 Node 环境下加载与测试。dsh 壳层（lib/index.js）通过
 * createMemoryStore() 拿到一组方法，再把它们挂到 dsh 工具与 pre-step 钩子上。
 *
 * 寿命模型（与基线保持一致）：
 *   每条记忆有一个"还能活多少分钟"的分数，档位只改变漏电速度：
 *     daily 1 分 = 1 分钟 / long 1 分 = 30 分钟 / forever 不掉分
 *   被 memory_search 想起来的条目会续命（初始 ×20%，单次封顶 30%，保底 120 分，6 小时冷却）。
 *   分数掉光先进 archive 档案（不直接删），可用 memory_recall 捞回。
 *   重要度够高自动升档（-> long -> forever），升了不回退。
 *
 * 存储：${DSH_HOME}/memory/memories.json，原子写入（写临时文件再 rename）。
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import os from "node:os";

const MINUTE = 60 * 1000;

// ——— 数值（越界会被夹住，不会把记忆弄坏）———
const BASE = {
  tiers: {
    daily: { rate: 1, recallCapPct: 0.5 },
    long: { rate: 1 / 30, recallCapPct: 1.0 },
    forever: { rate: 0, recallCapPct: 0 }
  },
  initialByImportance: { 1: 360, 2: 1440, 3: 4320, 4: 14400, 5: Infinity },
  kindFactor: { fact: 1, preference: 2, episode: 0.6 },
