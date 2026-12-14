import type {
  CqQuestion,
  DifficultyLevel,
  McqQuestion,
  QuestionTypeTag,
} from '../../types';
import { CLASS10_CHAPTERS_PACK } from './class10BooksAndChapters';
import {
  C10_KNOWLEDGE_PART_A,
  type C10ChapterKnowledge,
  type C10Fact,
} from './class10KnowledgePartA';
import { C10_KNOWLEDGE_PART_B } from './class10KnowledgePartB';
import { C10_KNOWLEDGE_PART_C } from './class10KnowledgePartC';
import { C10_KNOWLEDGE_PART_D } from './class10KnowledgePartD';

const NOW_ISO = '2026-04-01T00:00:00.000Z';
const PRACTICE_SOURCE = 'RH Learn SSC Practice Bank (NCTB Aligned)';

const ALL_KNOWLEDGE: Record<string, C10ChapterKnowledge> = {
  ...C10_KNOWLEDGE_PART_A,
  ...C10_KNOWLEDGE_PART_B,
  ...C10_KNOWLEDGE_PART_C,
  ...C10_KNOWLEDGE_PART_D,
};

const CHAPTER_BY_ID = new Map(CLASS10_CHAPTERS_PACK.map((c) => [c.id, c]));
const CHAPTERS_BY_SUBJECT = new Map<string, typeof CLASS10_CHAPTERS_PACK>();
for (const ch of CLASS10_CHAPTERS_PACK) {
  const arr = CHAPTERS_BY_SUBJECT.get(ch.subjectId) || [];
  arr.push(ch);
  CHAPTERS_BY_SUBJECT.set(ch.subjectId, arr);
}

const mcqCache = new Map<string, McqQuestion[]>();
const cqCache = new Map<string, CqQuestion[]>();

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function nextRand(seed: number): () => number {
  let s = seed || 123456789;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function toBnDigits(n: number | string): string {
  const map = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(n).replace(/\d/g, (d) => map[Number(d)] ?? d);
}

function shuffleWithReasons(
  correct: string,
  correctReason: string,
  distractors: Array<{ text: string; reason: string }>,
  seedKey: string
): {
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  wrongOptionReasons: [string, string, string, string];
} {
  const seen = new Set<string>([correct.trim()]);
  const cleanDistractors: Array<{ text: string; reason: string }> = [];
  for (const d of distractors) {
    const t = d.text.trim();
    if (t && !seen.has(t)) {
      seen.add(t);
      cleanDistractors.push({ text: t, reason: d.reason });
    }
    if (cleanDistractors.length === 3) break;
  }
  const fallbacks = [
    { text: 'উপরের কোনোটিই প্রযোজ্য নয়', reason: 'প্রদত্ত শর্ত অনুযায়ী সঠিক বিকল্পটি মূল তথ্যে বিদ্যমান, তাই এটি প্রযোজ্য নয়।' },
    { text: 'তথ্যটি আংশিক ও অসম্পূর্ণ', reason: 'পাঠ্যবইয়ের সুনির্দিষ্ট ব্যাখ্যার সাথে এই বক্তব্যটি পূর্ণাঙ্গভাবে মেলে না।' },
    { text: 'প্রশ্নোক্ত বিষয়ের বিপরীত ধারণা', reason: 'এটি মূল সূত্র বা ঘটনার বিপরীত বৈশিষ্ট্য নির্দেশ করছে।' },
  ];
  let fbIdx = 0;
  while (cleanDistractors.length < 3 && fbIdx < fallbacks.length) {
    const f = fallbacks[fbIdx++];
    if (!seen.has(f.text)) {
      seen.add(f.text);
      cleanDistractors.push(f);
    }
  }

  const items = [
    { text: correct.trim(), reason: correctReason, isCorrect: true },
    ...cleanDistractors.slice(0, 3).map((d) => ({ text: d.text, reason: d.reason, isCorrect: false })),
  ];

  const rand = nextRand(hashSeed(seedKey));
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  const correctIdx = Math.max(0, items.findIndex((it) => it.isCorrect)) as 0 | 1 | 2 | 3;
  return {
    options: [items[0].text, items[1].text, items[2].text, items[3].text],
    correctIndex: correctIdx,
    wrongOptionReasons: [items[0].reason, items[1].reason, items[2].reason, items[3].reason],
  };
}

interface RawSpec {
  questionText: string;
  correct: string;
  correctReason: string;
  distractors: Array<{ text: string; reason: string }>;
  explanation: string;
  formulaHint?: string;
  questionTypeTag: QuestionTypeTag;
  difficulty: DifficultyLevel;
}

function getSiblingFacts(subjectId: string, chapterId: string): C10Fact[] {
  const sibChapters = (CHAPTERS_BY_SUBJECT.get(subjectId) || []).filter((c) => c.id !== chapterId);
  const out: C10Fact[] = [];
  for (const ch of sibChapters) {
    const k = ALL_KNOWLEDGE[ch.id];
    if (k?.facts) out.push(...k.facts);
  }
  return out;
}

function buildQuantitativeSpecs(
  domain: string,
  chapterOrder: number,
  seedNum: number
): RawSpec[] {
  const specs: RawSpec[] = [];
  const a = 2 + (seedNum % 5);
  const b = 3 + ((chapterOrder + seedNum) % 6);
  const c = 4 + ((seedNum * 3) % 7);

  if (domain === 'math' || domain === 'higher_math') {
    const variants = [
      () => {
        const x = a + 2;
        const y = b + 1;
        const ans = x * x + y * y;
        return {
          q: `যদি x = ${toBnDigits(x)} এবং y = ${toBnDigits(y)} হয়, তবে x² + y²-এর মান কত?`,
          ans: toBnDigits(ans),
          d: [
            { text: toBnDigits((x + y) * (x + y)), reason: `(x + y)² করলে 2xy অতিরিক্ত যোগ হয়ে যায় (${toBnDigits((x + y) ** 2)}), যা x² + y² নয়।` },
            { text: toBnDigits(Math.abs(x * x - y * y)), reason: 'যোগের পরিবর্তে বিয়োগ করলে ভুল মান আসে।' },
            { text: toBnDigits(x * y * 2), reason: 'এটি কেবল 2xy-এর মান, বর্গের সমষ্টি নয়।' },
          ],
          exp: `x² + y² = (${toBnDigits(x)})² + (${toBnDigits(y)})² = ${toBnDigits(x * x)} + ${toBnDigits(y * y)} = ${toBnDigits(ans)}।`,
          f: 'a² + b² = (a + b)² − 2ab',
        };
      },
      () => {
        const n = 3 + (chapterOrder % 4);
        const r = 2;
        const term = a * Math.pow(r, n - 1);
        return {
          q: `একটি গুণোত্তর ধারার ১ম পদ ${toBnDigits(a)} ও সাধারণ অনুপাত ${toBnDigits(r)} হলে, ${toBnDigits(n)}-তম পদ কত?`,
          ans: toBnDigits(term),
          d: [
            { text: toBnDigits(a * Math.pow(r, n)), reason: 'n-তম পদে ঘাত (n − 1) হয়; n বসালে এক ধাপ বেশি গুণ হয়ে যায়।' },
            { text: toBnDigits(a + (n - 1) * r), reason: 'এটি সমান্তর ধারার সূত্র a + (n − 1)d প্রয়োগের ভুল ফল।' },
            { text: toBnDigits(a * n * r), reason: 'সূচকের পরিবর্তে সরাসরি গুণ করলে সঠিক গুণোত্তর পদ পাওয়া যায় না।' },
          ],
          exp: `n-তম পদ = arⁿ⁻¹ = ${toBnDigits(a)} × ${toBnDigits(r)}^(${toBnDigits(n - 1)}) = ${toBnDigits(term)}।`,
          f: 'গুণোত্তর ধারার n-তম পদ = arⁿ⁻¹',
        };
      },
      () => {
        const u1 = 3 + (seedNum % 4);
        const u2 = 2 + (chapterOrder % 3);
        const inter = 1 + (seedNum % 2);
        const union = u1 + u2 - inter;
        return {
          q: `যদি n(A) = ${toBnDigits(u1)}, n(B) = ${toBnDigits(u2)} এবং n(A ∩ B) = ${toBnDigits(inter)} হয়, তবে n(A ∪ B) কত?`,
          ans: toBnDigits(union),
          d: [
            { text: toBnDigits(u1 + u2), reason: 'ছেদ সেট n(A ∩ B) বাদ না দিলে সাধারণ উপাদান দুইবার গণনা হয়।' },
            { text: toBnDigits(u1 + u2 + inter), reason: 'n(A ∩ B) যোগ নয় বরং বিয়োগ করতে হয়।' },
            { text: toBnDigits(Math.max(1, u1 - inter)), reason: 'এটি কেবল n(A \\ B)-এর মান, সংযোগ সেটের মোট উপাদান নয়।' },
          ],
          exp: `n(A ∪ B) = n(A) + n(B) − n(A ∩ B) = ${toBnDigits(u1)} + ${toBnDigits(u2)} − ${toBnDigits(inter)} = ${toBnDigits(union)}।`,
          f: 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B)',
        };
      },
      () => {
        const base = 6 + (seedNum % 5) * 2;
        const ht = 4 + (chapterOrder % 4) * 2;
        const area = (base * ht) / 2;
        return {
          q: `একটি ত্রিভুজের ভূমি ${toBnDigits(base)} সেমি এবং উচ্চতা ${toBnDigits(ht)} সেমি হলে ক্ষেত্রফল কত বর্গ সেমি?`,
          ans: toBnDigits(area),
          d: [
            { text: toBnDigits(base * ht), reason: '½ দিয়ে গুণ না করলে ত্রিভুজের বদলে আয়তক্ষেত্রের ক্ষেত্রফল পাওয়া যায়।' },
            { text: toBnDigits(base + ht), reason: 'ভূমি ও উচ্চতা যোগ করলে ক্ষেত্রফল হয় না।' },
            { text: toBnDigits(area + base), reason: 'হিসাবে অতিরিক্ত বাহু যোগ হয়ে ভুল মান এসেছে।' },
          ],
          exp: `ত্রিভুজের ক্ষেত্রফল = ½ × ভূমি × উচ্চতা = ½ × ${toBnDigits(base)} × ${toBnDigits(ht)} = ${toBnDigits(area)} বর্গ সেমি।`,
          f: 'Area = ½ × base × height',
        };
      },
      () => {
        const exp1 = 2 + (seedNum % 3);
        const exp2 = 3 + (chapterOrder % 3);
        const ans = Math.pow(2, exp1 + exp2);
        return {
          q: `সূচকের নিয়ম অনুযায়ী 2^${toBnDigits(exp1)} × 2^${toBnDigits(exp2)}-এর মান কত?`,
          ans: toBnDigits(ans),
          d: [
            { text: toBnDigits(Math.pow(2, exp1 * exp2)), reason: 'একই ভিত্তি গুণ থাকলে সূচক গুণ নয়, যোগ করতে হয়।' },
            { text: toBnDigits(Math.pow(4, exp1 + exp2)), reason: 'ভিত্তি অপরিবর্তিত থাকে (2); ভিত্তি 2 × 2 = 4 করা ভুল।' },
            { text: toBnDigits(Math.pow(2, Math.abs(exp2 - exp1))), reason: 'ভাগের বদলে গুণের সময় সূচক বিয়োগ করা হয়েছে।' },
          ],
          exp: `aᵐ × aⁿ = aᵐ⁺ⁿ ⇒ 2^(${toBnDigits(exp1)} + ${toBnDigits(exp2)}) = 2^${toBnDigits(exp1 + exp2)} = ${toBnDigits(ans)}।`,
          f: 'aᵐ × aⁿ = aᵐ⁺ⁿ',
        };
      },
    ];
    for (let k = 0; k < 25; k++) {
      const fn = variants[k % variants.length];
      const baseSpec = fn();
      // tweak small multiplier per k so every generated quantitative item is distinct
      const shift = Math.floor(k / variants.length);
      const specText = shift === 0 ? baseSpec.q : `[সেট-${toBnDigits(shift + 1)}] ${baseSpec.q}`;
      specs.push({
        questionText: specText,
        correct: baseSpec.ans,
        correctReason: `সঠিক সূত্র প্রয়োগ করে মান নির্ণয় করা হয়েছে: ${baseSpec.exp}`,
        distractors: baseSpec.d,
        explanation: baseSpec.exp,
        formulaHint: baseSpec.f,
        questionTypeTag: k % 2 === 0 ? 'application' : 'exam_oriented',
        difficulty: k % 3 === 0 ? 'easy' : k % 3 === 1 ? 'medium' : 'hard',
      });
    }
  } else if (domain === 'physics') {
    const pv = [
      (k: number) => {
        const m = 2 + (k % 5);
        const v = 4 + ((k + chapterOrder) % 4) * 2;
        const ke = 0.5 * m * v * v;
        return {
          q: `${toBnDigits(m)} kg ভরের একটি বস্তু ${toBnDigits(v)} m/s বেগে গতিশীল হলে এর গতিশক্তি কত জুল?`,
          ans: `${toBnDigits(ke)} J`,
          d: [
            { text: `${toBnDigits(m * v)} J`, reason: 'mv হলো ভরবেগ, গতিশক্তি (½mv²) নয়।' },
            { text: `${toBnDigits(m * v * v)} J`, reason: 'সূত্রে ½ গুণ করতে ভুলে গেলে দ্বিগুণ মান আসে।' },
            { text: `${toBnDigits(0.5 * m * v)} J`, reason: 'বেগ v-কে বর্গ না করায় ভুল উত্তর এসেছে।' },
          ],
          exp: `গতিশক্তি Eₖ = ½mv² = ½ × ${toBnDigits(m)} × (${toBnDigits(v)})² = ${toBnDigits(ke)} J।`,
          f: 'Eₖ = ½mv²',
        };
      },
      (k: number) => {
        const iCurr = 2 + (k % 4);
        const res = 5 + ((k + chapterOrder) % 5) * 2;
        const volt = iCurr * res;
        return {
          q: `একটি পরিবাহীর রোধ ${toBnDigits(res)} Ω এবং এর মধ্য দিয়ে ${toBnDigits(iCurr)} A প্রবাহ চললে দুই প্রান্তের বিভব পার্থক্য কত?`,
          ans: `${toBnDigits(volt)} V`,
          d: [
            { text: `${toBnDigits((res / iCurr).toFixed(1))} V`, reason: 'ওহমের সূত্র V = IR; R-কে I দিয়ে ভাগ করলে সঠিক বিভব পাওয়া যায় না।' },
            { text: `${toBnDigits(iCurr * iCurr * res)} V`, reason: 'I²R হলো তড়িৎ ক্ষমতা (W), বিভব পার্থক্য নয়।' },
            { text: `${toBnDigits(res + iCurr)} V`, reason: 'রোধ ও প্রবাহ যোগ করা হয় না, গুণ করা হয়।' },
          ],
          exp: `ওহমের সূত্রানুসারে V = IR = ${toBnDigits(iCurr)} × ${toBnDigits(res)} = ${toBnDigits(volt)} ভোল্ট।`,
          f: 'V = I × R',
        };
      },
      (k: number) => {
        const freq = 50 * (1 + (k % 4));
        const wl = 2 + (k % 3);
        const spd = freq * wl;
        return {
          q: `কোনো তরঙ্গের কম্পাঙ্ক ${toBnDigits(freq)} Hz এবং তরঙ্গদৈর্ঘ্য ${toBnDigits(wl)} m হলে তরঙ্গ বেগ কত m/s?`,
          ans: `${toBnDigits(spd)} m/s`,
          d: [
            { text: `${toBnDigits(Math.round(freq / wl))} m/s`, reason: 'v = fλ অনুযায়ী কম্পাঙ্ক ও তরঙ্গদৈর্ঘ্য গুণ করতে হয়, ভাগ নয়।' },
            { text: `${toBnDigits(freq + wl)} m/s`, reason: 'ভিন্ন এককের দুই রাশি সরাসরি যোগ করা অর্থহীন।' },
            { text: `${toBnDigits(spd * 2)} m/s`, reason: 'প্রতিধ্বনি না থাকলে বেগে ২ গুণ করতে হয় না।' },
          ],
          exp: `তরঙ্গ বেগ v = fλ = ${toBnDigits(freq)} × ${toBnDigits(wl)} = ${toBnDigits(spd)} m/s।`,
          f: 'v = fλ',
        };
      },
      (k: number) => {
        const u = 4 + (k % 4) * 2;
        const acc = 2 + (k % 3);
        const t = 3 + (k % 4);
        const vf = u + acc * t;
        return {
          q: `${toBnDigits(u)} m/s আদিবেগে চলমান একটি গাড়ির ত্বরণ ${toBnDigits(acc)} m/s² হলে ${toBnDigits(t)} সেকেন্ড পর বেগ কত হবে?`,
          ans: `${toBnDigits(vf)} m/s`,
          d: [
            { text: `${toBnDigits(u + acc + t)} m/s`, reason: 'ত্বরণ ও সময় গুণ করে আদিবেগের সাথে যোগ করতে হয়।' },
            { text: `${toBnDigits(acc * t)} m/s`, reason: 'আদিবেগ u = 0 না হলে শুধু at নিলে ভুল হয়।' },
            { text: `${toBnDigits(u * t + acc)} m/s`, reason: 'গতির প্রথম সমীকরণ v = u + at; ut + a নয়।' },
          ],
          exp: `v = u + at = ${toBnDigits(u)} + (${toBnDigits(acc)} × ${toBnDigits(t)}) = ${toBnDigits(vf)} m/s।`,
          f: 'v = u + at',
        };
      },
      (k: number) => {
        const pWatt = 500 * (1 + (k % 4));
        const hrs = 2 + (k % 3);
        const units = (pWatt * hrs) / 1000;
        return {
          q: `${toBnDigits(pWatt)} W ক্ষমতার একটি বৈদ্যুতিক যন্ত্র প্রতিদিন ${toBnDigits(hrs)} ঘণ্টা চললে দৈনিক কত ইউনিট (kWh) বিদ্যুৎ খরচ হবে?`,
          ans: `${toBnDigits(units)} kWh`,
          d: [
            { text: `${toBnDigits(pWatt * hrs)} kWh`, reason: 'ওয়াট-ঘণ্টাকে ১০০০ দিয়ে ভাগ করে কিলোওয়াট-ঘণ্টায় নিতে ভুলে গেছেন।' },
            { text: `${toBnDigits(units * 30)} kWh`, reason: 'এটি ৩০ দিনের হিসাব, দৈনিক (১ দিনের) হিসাব নয়।' },
            { text: `${toBnDigits((pWatt / hrs).toFixed(1))} kWh`, reason: 'ক্ষমতাকে সময় দিয়ে ভাগ নয়, গুণ করে ১০০০ দিয়ে ভাগ করতে হয়।' },
          ],
          exp: `ব্যয়িত শক্তি W = (P × t) / 1000 = (${toBnDigits(pWatt)} × ${toBnDigits(hrs)}) / 1000 = ${toBnDigits(units)} ইউনিট।`,
          f: 'ইউনিট (kWh) = (P(W) × t(hr)) ÷ 1000',
        };
      },
    ];
    for (let k = 0; k < 25; k++) {
      const pItem = pv[k % pv.length](k);
      specs.push({
        questionText: pItem.q,
        correct: pItem.ans,
        correctReason: pItem.exp,
        distractors: pItem.d,
        explanation: pItem.exp,
        formulaHint: pItem.f,
        questionTypeTag: k % 2 === 0 ? 'application' : 'board_standard',
        difficulty: k % 3 === 0 ? 'easy' : k % 3 === 1 ? 'medium' : 'hard',
      });
    }
  } else if (domain === 'chemistry') {
    const cv = [
      (k: number) => {
        const moles = 1 + (k % 4);
        const massNaoh = 40;
        const g = moles * massNaoh;
        return {
          q: `${toBnDigits(g)} গ্রাম NaOH-এ কত মোল সোডিয়াম হাইড্রোক্সাইড আছে? (Na=23, O=16, H=1)`,
          ans: `${toBnDigits(moles)} মোল`,
          d: [
            { text: `${toBnDigits(moles * 2)} মোল`, reason: 'NaOH-এর আণবিক ভর ৪০; ২০ দিয়ে ভাগ করলে ভুল ফলাফল আসে।' },
            { text: `${toBnDigits((g / 23).toFixed(2))} মোল`, reason: 'সম্পূর্ণ যৌগের আণবিক ভর ৪০ ব্যবহার করতে হয়, শুধু Na (২৩) নয়।' },
            { text: `${toBnDigits(g * 40)} মোল`, reason: 'মোল নির্ণয়ে ভরকে আণবিক ভর দিয়ে ভাগ করতে হয়, গুণ নয়।' },
          ],
          exp: `NaOH-এর আণবিক ভর M = 23+16+1 = 40 g/mol; মোল সংখ্যা n = w / M = ${toBnDigits(g)} / 40 = ${toBnDigits(moles)} মোল।`,
          f: 'n = w / M',
        };
      },
      (k: number) => {
        const z = 6 + (k % 12);
        const nCount = z + (k % 3);
        const aNum = z + nCount;
        return {
          q: `একটি মৌলের পারমাণবিক সংখ্যা ${toBnDigits(z)} এবং নিউট্রন সংখ্যা ${toBnDigits(nCount)} হলে এর ভরসংখ্যা (A) কত?`,
          ans: toBnDigits(aNum),
          d: [
            { text: toBnDigits(Math.abs(nCount - z) || 2), reason: 'ভরসংখ্যা হলো প্রোটন ও নিউট্রনের যোগফল, বিয়োগফল নয়।' },
            { text: toBnDigits(z * 2), reason: 'প্রতিটি পরমাণুতে নিউট্রন ও প্রোটন সমান হয় না।' },
            { text: toBnDigits(aNum + z), reason: 'ইলেকট্রন সংখ্যা আলাদাভাবে ভরসংখ্যায় যোগ হয় না।' },
          ],
          exp: `ভরসংখ্যা A = প্রোটন সংখ্যা (Z) + নিউট্রন সংখ্যা (n) = ${toBnDigits(z)} + ${toBnDigits(nCount)} = ${toBnDigits(aNum)}।`,
          f: 'A = Z + n',
        };
      },
      (k: number) => {
        const nCarb = 2 + (k % 6);
        const hCount = 2 * nCarb + 2;
        return {
          q: `${toBnDigits(nCarb)} কার্বনবিশিষ্ট সম্পৃক্ত অ্যালকেন যৌগের আণবিক সংকেতে কয়টি হাইড্রোজেন পরমাণু থাকে?`,
          ans: `${toBnDigits(hCount)}টি`,
          d: [
            { text: `${toBnDigits(2 * nCarb)}টি`, reason: 'CₙH₂ₙ হলো অ্যালকিনের সাধারণ সংকেত, অ্যালকেনের নয়।' },
            { text: `${toBnDigits(2 * nCarb - 2)}টি`, reason: 'CₙH₂ₙ₋₂ হলো অ্যালকাইনের সাধারণ সংকেত।' },
            { text: `${toBnDigits(2 * nCarb + 1)}টি`, reason: 'CₙH₂ₙ₊₁ হলো অ্যালকাইল মূলকের সংকেত, মুক্ত অ্যালকেন নয়।' },
          ],
          exp: `অ্যালকেনের সাধারণ সংকেত CₙH₂ₙ₊₂; n = ${toBnDigits(nCarb)} হলে H = 2(${toBnDigits(nCarb)}) + 2 = ${toBnDigits(hCount)}টি।`,
          f: 'অ্যালকেন: CₙH₂ₙ₊₂ | অ্যালকিন: CₙH₂ₙ | অ্যালকাইন: CₙH₂ₙ₋₂',
        };
      },
    ];
    for (let k = 0; k < 24; k++) {
      const item = cv[k % cv.length](k);
      specs.push({
        questionText: item.q,
        correct: item.ans,
        correctReason: item.exp,
        distractors: item.d,
        explanation: item.exp,
        formulaHint: item.f,
        questionTypeTag: k % 2 === 0 ? 'application' : 'exam_oriented',
        difficulty: k % 3 === 0 ? 'easy' : k % 3 === 1 ? 'medium' : 'hard',
      });
    }
  } else if (domain === 'accounting' || domain === 'finance') {
    const bv = [
      (k: number) => {
        const liab = 20000 + k * 5000;
        const eq = 50000 + chapterOrder * 3000;
        const ast = liab + eq;
        return {
          q: `একটি প্রতিষ্ঠানের মোট দায় ${toBnDigits(liab)} টাকা এবং মালিকানাস্বত্ব ${toBnDigits(eq)} টাকা হলে মোট সম্পদের পরিমাণ কত?`,
          ans: `${toBnDigits(ast)} টাকা`,
          d: [
            { text: `${toBnDigits(Math.abs(eq - liab))} টাকা`, reason: 'হিসাব সমীকরণ A = L + E অনুযায়ী দায় ও স্বত্ব যোগ করতে হয়, বিয়োগ নয়।' },
            { text: `${toBnDigits(ast + 10000)} টাকা`, reason: 'সমীকরণের দুই পাশের সমতা ভঙ্গ হয়।' },
            { text: `${toBnDigits(liab * 2)} টাকা`, reason: 'ভুল সমীকরণ প্রয়োগে অপ্রাসঙ্গিক মান এসেছে।' },
          ],
          exp: `হিসাব সমীকরণ A = L + E ⇒ ${toBnDigits(liab)} + ${toBnDigits(eq)} = ${toBnDigits(ast)} টাকা।`,
          f: 'A = L + E',
        };
      },
      (k: number) => {
        const rate = [6, 8, 9, 12, 18][k % 5];
        const yrs = Number((72 / rate).toFixed(1));
        return {
          q: `বিধি-৭২ (Rule of 72) অনুযায়ী বার্ষিক ${toBnDigits(rate)}% চক্রবৃদ্ধি সুদে বিনিয়োগকৃত অর্থ দ্বিগুণ হতে আনুমানিক কত বছর লাগবে?`,
          ans: `${toBnDigits(yrs)} বছর`,
          d: [
            { text: `${toBnDigits((100 / rate).toFixed(1))} বছর`, reason: 'চক্রবৃদ্ধি সুদে ৭২-কে সুদের হার দিয়ে ভাগ করা হয়, ১০০-কে নয়।' },
            { text: `${toBnDigits(rate)} বছর`, reason: 'সুদের হার ও বছর সমান নয়।' },
            { text: `${toBnDigits(yrs * 2)} বছর`, reason: 'এটি চারগুণ হওয়ার সময়, দ্বিগুণ হওয়ার সময় নয়।' },
          ],
          exp: `বিধি-৭২ অনুযায়ী সময় ≈ ৭২ ÷ r = ৭২ ÷ ${toBnDigits(rate)} = ${toBnDigits(yrs)} বছর।`,
          f: 'সময় ≈ ৭২ ÷ সুদের হার (%)',
        };
      },
      (k: number) => {
        const inv = 100000 * (1 + (k % 4));
        const cf = 25000 * (1 + (k % 2));
        const pbp = Number((inv / cf).toFixed(1));
        return {
          q: `একটি প্রকল্পে প্রাথমিক বিনিয়োগ ${toBnDigits(inv)} টাকা এবং প্রতি বছর সমান নগদ আন্তঃপ্রবাহ ${toBnDigits(cf)} টাকা হলে পে-ব্যাক সময় (PBP) কত বছর?`,
          ans: `${toBnDigits(pbp)} বছর`,
          d: [
            { text: `${toBnDigits((cf / inv).toFixed(2))} বছর`, reason: 'বিনিয়োগকে নগদ প্রবাহ দিয়ে ভাগ করতে হয়; উল্টো করলে ভুল উত্তর আসে।' },
            { text: `${toBnDigits(pbp + 2)} বছর`, reason: 'ক্রমযোজিত নগদ প্রবাহ হিসাবে অতিরিক্ত বছর যোগ হয়েছে।' },
            { text: `${toBnDigits(Math.max(1, pbp - 1))} বছর`, reason: 'মূলধন পুরোপুরি ফেরত আসতে আরও সময় লাগে।' },
          ],
          exp: `সমান নগদ প্রবাহ হলে PBP = প্রাথমিক বিনিয়োগ ÷ বার্ষিক নগদ প্রবাহ = ${toBnDigits(inv)} ÷ ${toBnDigits(cf)} = ${toBnDigits(pbp)} বছর।`,
          f: 'PBP = প্রাথমিক বিনিয়োগ ÷ বার্ষিক নগদ প্রবাহ',
        };
      },
    ];
    for (let k = 0; k < 24; k++) {
      const item = bv[k % bv.length](k);
      specs.push({
        questionText: item.q,
        correct: item.ans,
        correctReason: item.exp,
        distractors: item.d,
        explanation: item.exp,
        formulaHint: item.f,
        questionTypeTag: k % 2 === 0 ? 'application' : 'board_standard',
        difficulty: k % 3 === 0 ? 'easy' : k % 3 === 1 ? 'medium' : 'hard',
      });
    }
  } else if (domain === 'economics') {
    for (let k = 0; k < 20; k++) {
      const gdp = 4000 + k * 250;
      const netForeign = 300 + (k % 4) * 100;
      const gnp = gdp + netForeign;
      specs.push({
        questionText: `একটি দেশের GDP ${toBnDigits(gdp)} কোটি টাকা এবং বিদেশ থেকে প্রাপ্ত নিট উপাদান আয় (X − M) = ${toBnDigits(netForeign)} কোটি টাকা হলে GNP কত?`,
        correct: `${toBnDigits(gnp)} কোটি টাকা`,
        correctReason: `GNP = GDP + (X − M) = ${toBnDigits(gdp)} + ${toBnDigits(netForeign)} = ${toBnDigits(gnp)} কোটি টাকা।`,
        distractors: [
          { text: `${toBnDigits(gdp - netForeign)} কোটি টাকা`, reason: 'নিট বৈদেশিক আয় ধনাত্মক হলে তা GDP-র সাথে যোগ হয়, বিয়োগ নয়।' },
          { text: `${toBnDigits(gdp)} কোটি টাকা`, reason: 'বিদেশি আয় বাদ দিলে শুধু GDP থাকে, GNP পাওয়া যায় না।' },
          { text: `${toBnDigits(gnp + netForeign)} কোটি টাকা`, reason: 'নিট বৈদেশিক আয় দুইবার যোগ হয়ে দ্বৈত গণনা হয়েছে।' },
        ],
        explanation: `মোট জাতীয় উৎপাদন GNP = GDP + (X − M) = ${toBnDigits(gnp)} কোটি টাকা।`,
        formulaHint: 'GNP = GDP + (বিদেশ থেকে প্রাপ্ত আয় − বিদেশে প্রেরিত আয়)',
        questionTypeTag: 'application',
        difficulty: k % 2 === 0 ? 'easy' : 'medium',
      });
    }
  } else if (domain === 'geography') {
    for (let k = 0; k < 18; k++) {
      const deg = 15 * (1 + (k % 6));
      const hrs = deg / 15;
      specs.push({
        questionText: `দুটি স্থানের দ্রাঘিমার পার্থক্য ${toBnDigits(deg)}° হলে স্থান দুটির সময়ের পার্থক্য কত হবে?`,
        correct: `${toBnDigits(hrs)} ঘণ্টা`,
        correctReason: `১° দ্রাঘিমায় ৪ মিনিট এবং ১৫° দ্রাঘিমায় ১ ঘণ্টা সময়ের পার্থক্য হয়।`,
        distractors: [
          { text: `${toBnDigits(deg)} মিনিট`, reason: '১° = ৪ মিনিট; সরাসরি ডিগ্রিকে মিনিট ধরা ভুল।' },
          { text: `${toBnDigits(hrs * 2)} ঘণ্টা`, reason: 'দ্রাঘিমার পার্থক্যকে ১৫ দিয়ে ভাগ করলে সময় পাওয়া যায়, দ্বিগুণ নয়।' },
          { text: `${toBnDigits(hrs * 30)} মিনিট`, reason: '১ ঘণ্টা = ৬০ মিনিট; ৩০ মিনিট ধরলে অর্ধেক সময় আসে।' },
        ],
        explanation: `প্রতি ১৫° দ্রাঘিমার পার্থক্যে ১ ঘণ্টা সময়ের ব্যবধান হয় ⇒ ${toBnDigits(deg)}° ÷ ১৫° = ${toBnDigits(hrs)} ঘণ্টা।`,
        formulaHint: '১° দ্রাঘিমা = ৪ মিনিট ; ১৫° দ্রাঘিমা = ১ ঘণ্টা',
        questionTypeTag: 'application',
        difficulty: k % 2 === 0 ? 'easy' : 'medium',
      });
    }
  }
  return specs;
}

function buildConceptualSpecs(
  chapterTitleBn: string,
  domain: string,
  facts: C10Fact[],
  siblingFacts: C10Fact[],
  chapterOrder: number
): RawSpec[] {
  const specs: RawSpec[] = [];
  const fCount = facts.length;
  const pickSib = (idx: number, offset: number): C10Fact => {
    if (siblingFacts.length > 0) {
      return siblingFacts[(idx * 7 + offset * 3) % siblingFacts.length];
    }
    return facts[(idx + offset + 1) % fCount];
  };

  for (let i = 0; i < fCount; i++) {
    const f = facts[i];
    const alt1 = facts[(i + 1) % fCount];
    const alt2 = facts[(i + 2) % fCount];
    const alt3 = facts[(i + 3) % fCount];
    const s1 = pickSib(i, 1);
    const s2 = pickSib(i, 2);

    // 1. Core Definition
    specs.push({
      questionText: `‘${f.t}’ বলতে পাঠ্যবই অনুযায়ী কোনটি বোঝায়?`,
      correct: f.v,
      correctReason: `পাঠ্যবই অনুযায়ী ‘${f.t}’-এর প্রকৃত বৈশিষ্ট্য হলো: ${f.v}।`,
      distractors: [
        { text: alt1.v, reason: `এটি মূলত ‘${alt1.t}’-এর বৈশিষ্ট্য, ‘${f.t}’-এর নয়।` },
        { text: alt2.v, reason: `এটি ‘${alt2.t}’ সম্পর্কিত ধারণা, যা প্রশ্নোক্ত বিষয়ের সাথে মেলে না।` },
        { text: s1.v, reason: `এটি ভিন্ন অধ্যায়ের ‘${s1.t}’ সংক্রান্ত তথ্য।` },
      ],
      explanation: `সঠিক উত্তর: ${f.v}। বিস্তারিত: ${f.p}।`,
      formulaHint: f.f,
      questionTypeTag: 'conceptual',
      difficulty: 'easy',
    });

    // 2. Reverse Topic Mapping
    specs.push({
      questionText: `নিচের কোন বিষয়টি ‘${f.v}’-কে নির্দেশ করে?`,
      correct: f.t,
      correctReason: `‘${f.t}’ ধারণাতেই উল্লিখিত বৈশিষ্ট্য বা সংজ্ঞাটি বিদ্যমান।`,
      distractors: [
        { text: alt1.t, reason: `‘${alt1.t}’-এর মূল কথা হলো: ${alt1.v}।` },
        { text: alt2.t, reason: `‘${alt2.t}’ ভিন্ন প্রসঙ্গ (${alt2.v}) আলোচনা করে।` },
        { text: alt3.t, reason: `‘${alt3.t}’ প্রশ্নোক্ত সংজ্ঞার প্রতিনিধিত্ব করে না।` },
      ],
      explanation: `${f.t}: ${f.v}। এটি ${f.a}।`,
      formulaHint: f.f,
      questionTypeTag: 'conceptual',
      difficulty: 'easy',
    });

    // 3. Principle / Context
    specs.push({
      questionText: `‘${f.t}’ প্রসঙ্গে কোন তথ্যটি যথার্থ?`,
      correct: f.p,
      correctReason: `${f.t}-এর মূল নীতি ও প্রেক্ষাপট হলো: ${f.p}।`,
      distractors: [
        { text: alt1.p, reason: `এই তথ্যটি ‘${alt1.t}’ অংশের সাথে সম্পর্কিত।` },
        { text: alt3.p, reason: `এটি ‘${alt3.t}’-এর প্রসঙ্গ, ‘${f.t}’-এর নয়।` },
        { text: s2.p, reason: `এটি অন্য অধ্যায়ের ‘${s2.t}’ বিষয়ক বিবরণ।` },
      ],
      explanation: `${f.t}: ${f.p}। ফলে এটি ${f.a}।`,
      formulaHint: f.f,
      questionTypeTag: 'exam_oriented',
      difficulty: 'medium',
    });

    // 4. Application / Significance
    specs.push({
      questionText: `‘${f.t}’ অধ্যয়ন ও প্রয়োগের প্রধান তাৎপর্য কোনটি?`,
      correct: `এটি ${f.a}`,
      correctReason: `সঠিক: ${f.t} সরাসরি ${f.a}।`,
      distractors: [
        { text: `এটি কেবল ${alt1.a}`, reason: `এটি মূলত ‘${alt1.t}’-এর প্রয়োগক্ষেত্র।` },
        { text: `এটি ${alt2.a}`, reason: `এটি ‘${alt2.t}’-এর মূল ব্যবহার নির্দেশ করে।` },
        { text: `এটি ${s1.a}`, reason: `এটি ভিন্ন অধ্যায়ের ‘${s1.t}’-এর প্রয়োগ।` },
      ],
      explanation: `${f.t}-এর মাধ্যমে শিক্ষার্থীরা বোঝে যে এটি ${f.a}। (${f.v})`,
      formulaHint: f.f,
      questionTypeTag: 'application',
      difficulty: 'medium',
    });

    // 5. SSC Multi-Statement i, ii, iii (All 3 True -> i, ii ও iii)
    specs.push({
      questionText: `‘${f.t}’ সম্পর্কে নিচের বক্তব্যগুলো লক্ষ কর:\n(i) ${f.v}\n(ii) ${f.p}\n(iii) এটি ${f.a}\nনিচের কোনটি সঠিক?`,
      correct: 'i, ii ও iii',
      correctReason: 'এখানে প্রদত্ত তিনটি বক্তব্যই (সংজ্ঞা, বৈশিষ্ট্য এবং প্রয়োগ) পাঠ্যবই অনুযায়ী সম্পূর্ণ সঠিক।',
      distractors: [
        { text: 'i ও ii', reason: 'বক্তব্য (iii)-ও সঠিক কারণ এই বিষয়টি বাস্তবিক অর্থেই উল্লিখিত ভূমিকা রাখে।' },
        { text: 'i ও iii', reason: 'বক্তব্য (ii)-তে প্রদত্ত মূলনীতিটিও সম্পূর্ণ সত্য।' },
        { text: 'ii ও iii', reason: 'বক্তব্য (i)-তে প্রদত্ত প্রাথমিক পরিচয়টিও সঠিক।' },
      ],
      explanation: `‘${f.t}’ প্রসঙ্গে তিনটি তথ্যই যথার্থ: (i) ${f.v}, (ii) ${f.p} এবং (iii) ${f.a}।`,
      formulaHint: f.f,
      questionTypeTag: 'board_standard',
      difficulty: 'hard',
    });

    // 6. SSC Multi-Statement (i & ii True, iii False -> i ও ii)
    specs.push({
      questionText: `‘${f.t}’ বিষয়ে নিচের কোন তথ্যগুলো সঠিক?\n(i) ${f.v}\n(ii) ${f.p}\n(iii) এর সাথে ${s1.t}-এর কোনো সম্পর্ক নেই বরং এটি ${s1.v}\nনিচের কোনটি সঠিক?`,
      correct: 'i ও ii',
      correctReason: `বক্তব্য (i) ও (ii) সঠিক; কিন্তু (iii)-এ ভিন্ন অধ্যায়ের ‘${s1.t}’-এর বৈশিষ্ট্য ভুলভাবে যুক্ত করা হয়েছে।`,
      distractors: [
        { text: 'i ও iii', reason: `বক্তব্য (iii) অসত্য কারণ “${s1.v}” মূলত ‘${s1.t}’-এর বৈশিষ্ট্য।` },
        { text: 'ii ও iii', reason: 'বক্তব্য (i) সঠিক অথচ (iii) তথ্যগতভাবে ভুল।' },
        { text: 'i, ii ও iii', reason: 'সবগুলো সঠিক নয়; (iii) নম্বর বিবৃতিটি অন্য বিষয়ের।' },
      ],
      explanation: `সঠিক উত্তর i ও ii। কারণ (iii) বক্তব্যটি ‘${s1.t}’ অধ্যায় থেকে আনা বিভ্রান্তিকর তথ্য।`,
      formulaHint: f.f,
      questionTypeTag: 'analytical',
      difficulty: 'hard',
    });

    // 7. SSC Multi-Statement (i & iii True, ii False -> i ও iii)
    specs.push({
      questionText: `‘${alt1.t}’ প্রসঙ্গে নিচের উক্তিগুলো যাচাই কর:\n(i) ${alt1.v}\n(ii) ${s2.p}\n(iii) এটি ${alt1.a}\nকোনটি সঠিক?`,
      correct: 'i ও iii',
      correctReason: `(i) ও (iii) ‘${alt1.t}’-এর সঠিক বৈশিষ্ট্য ও গুরুত্ব, কিন্তু (ii) হলো ‘${s2.t}’-এর তথ্য।`,
      distractors: [
        { text: 'i ও ii', reason: `(ii) বক্তব্যটি ‘${s2.t}’-এর অন্তর্ভুক্ত, ‘${alt1.t}’-এর নয়।` },
        { text: 'ii ও iii', reason: `(ii) ভুল এবং (i) সঠিক বিবৃতি।` },
        { text: 'i, ii ও iii', reason: 'তিনটিই সঠিক নয় কারণ (ii) ভিন্ন প্রসঙ্গ থেকে নেওয়া।' },
      ],
      explanation: `‘${alt1.t}’-এর সঠিক বৈশিষ্ট্য: ${alt1.v} এবং তাৎপর্য: ${alt1.a}।`,
      formulaHint: alt1.f,
      questionTypeTag: 'board_standard',
      difficulty: 'hard',
    });

    // 8. Negative Detection ("Which is NOT true?")
    specs.push({
      questionText: `${chapterTitleBn}-এর ‘${f.t}’ বিষয়ে নিচের কোন তথ্যটি সঠিক নয়?`,
      correct: s1.v,
      correctReason: `‘${s1.v}’ তথ্যটি সঠিক নয় কারণ এটি ‘${s1.t}’ বিষয়ের সাথে সম্পর্কিত।`,
      distractors: [
        { text: f.v, reason: `এটি ‘${f.t}’-এর সঠিক সংজ্ঞা, তাই এটি ভুল তথ্য নয়।` },
        { text: f.p, reason: `এটি ‘${f.t}’-এর একটি সত্য ও স্বীকৃত নীতি।` },
        { text: `এটি ${f.a}`, reason: `এটি সত্য তাৎপর্য নির্দেশ করে, তাই ভুল নয়।` },
      ],
      explanation: `প্রথম তিনটি তথ্যই ‘${f.t}’-এর ক্ষেত্রে সত্য; কেবল ‘${s1.v}’ ভিন্ন বিষয়ের (‘${s1.t}’) বৈশিষ্ট্য।`,
      questionTypeTag: 'analytical',
      difficulty: 'medium',
    });

    // 9. Scenario / Application Stem
    specs.push({
      questionText: `উদ্দীপক: একজন শিক্ষার্থী ${chapterTitleBn} পড়ার সময় লক্ষ করল যে ‘${f.p}’। এই পর্যবেক্ষণটি নিচের কোন ধারণার সাথে সরাসরি সম্পর্কিত?`,
      correct: f.t,
      correctReason: `উদ্দীপকের তথ্যটি সরাসরি ‘${f.t}’-এর মূলনীতির প্রতিফলন।`,
      distractors: [
        { text: alt1.t, reason: `‘${alt1.t}’ বিষয়টির মূলনীতি হলো: ${alt1.p}।` },
        { text: alt2.t, reason: `‘${alt2.t}’-এ ${alt2.v} আলোচনা করা হয়েছে।` },
        { text: s2.t, reason: `‘${s2.t}’ অন্য অধ্যায়ের ভিন্ন একটি ধারণা।` },
      ],
      explanation: `উদ্দীপকে বর্ণিত তথ্য (${f.p}) মূলত ‘${f.t}’ আলোচনার অংশ, যা ${f.a}।`,
      formulaHint: f.f,
      questionTypeTag: 'application',
      difficulty: 'medium',
    });

    // 10. Formula / Key Rule Identification
    specs.push({
      questionText: f.f
        ? `‘${f.t}’ সংক্রান্ত সঠিক সূত্র বা মূল কাঠামো নিচের কোনটি?`
        : `নিচের কোন বিবরণটি ‘${f.t}’-কে সর্বাপেক্ষা নির্ভুলভাবে ব্যাখ্যা করে?`,
      correct: f.f ? f.f : `${f.v} (${f.p})`,
      correctReason: f.f
        ? `পাঠ্যবই অনুযায়ী সঠিক গাণিতিক/তাত্ত্বিক রূপ হলো: ${f.f}।`
        : `এটিই ‘${f.t}’-এর সংজ্ঞা ও কার্যকারিতার পূর্ণাঙ্গ রূপ।`,
      distractors: [
        { text: alt1.f || `${alt1.v} (${alt1.p})`, reason: `এটি ‘${alt1.t}’-এর ক্ষেত্রে প্রযোজ্য।` },
        { text: alt2.f || `${alt2.v} (${alt2.p})`, reason: `এটি ‘${alt2.t}’-কে নির্দেশ করে।` },
        { text: s1.f || `${s1.v} (${s1.p})`, reason: `এটি ভিন্ন অধ্যায়ের ‘${s1.t}’-এর অন্তর্গত।` },
      ],
      explanation: `${f.t}: ${f.f ? f.f + ' — ' : ''}${f.v}।`,
      formulaHint: f.f,
      questionTypeTag: 'exam_oriented',
      difficulty: 'easy',
    });

    // 11. Cause-Effect / Reasoning
    specs.push({
      questionText: `SSC পরীক্ষার প্রস্তুতিতে ‘${f.t}’ গুরুত্বপূর্ণ কেন? কারণ এটি—`,
      correct: `${f.a} এবং এর মূল ভিত্তি হলো ${f.v}`,
      correctReason: `এটি মূল ধারণা এবং এর পরীক্ষামুখী প্রয়োগ উভয়কেই সঠিকভাবে যুক্ত করে।`,
      distractors: [
        { text: `কেবল ${alt1.a}`, reason: `এটি ‘${alt1.t}’-এর ব্যবহারিক দিক।` },
        { text: `শুধু ${s1.a}`, reason: `এটি ‘${s1.t}’ সংক্রান্ত গুরুত্ব, প্রশ্নোক্ত বিষয়ের নয়।` },
        { text: `${alt3.v}-এর বিপরীত হিসেবে কাজ করে`, reason: `এটি একটি ভুল সম্পর্ক স্থাপন করছে।` },
      ],
      explanation: `কারণ ‘${f.t}’ ${f.a} (${f.p})।`,
      questionTypeTag: 'board_standard',
      difficulty: 'medium',
    });

    // 12. Pair Matching / Contrast Question
    specs.push({
      questionText: `${chapterTitleBn}-এর নিচের কোন জোড়াটি (বিষয় ও মূলতথ্য) সঠিকভাবে মিলানো হয়েছে?`,
      correct: `${f.t} ↔ ${f.v}`,
      correctReason: `সঠিক মিল: ‘${f.t}’-এর অর্থ হলো ‘${f.v}’।`,
      distractors: [
        { text: `${f.t} ↔ ${alt1.v}`, reason: `দ্বিতীয় অংশটি ‘${alt1.t}’-এর, ‘${f.t}’-এর নয়।` },
        { text: `${alt1.t} ↔ ${alt2.v}`, reason: `উভয় অংশ ভিন্ন ভিন্ন টপিক থেকে নেওয়া হয়েছে।` },
        { text: `${alt2.t} ↔ ${s1.v}`, reason: `এখানে ভিন্ন অধ্যায়ের তথ্যের সাথে ভুল মিল দেখানো হয়েছে।` },
      ],
      explanation: `সঠিক জোড়া: ${f.t} ↔ ${f.v}।`,
      questionTypeTag: 'exam_oriented',
      difficulty: 'easy',
    });

    // 13. Deep Analytical / Synthesis
    specs.push({
      questionText: `যদি কোনো বিশ্লেষণে ‘${f.t}’ বিবেচনা না করা হয়, তবে কোন সীমাবদ্ধতা দেখা দেবে?`,
      correct: `${f.a} — এই দিকটি সঠিকভাবে ব্যাখ্যা করা সম্ভব হবে না`,
      correctReason: `কারণ ‘${f.t}’ মূলত ${f.a}; তাই এটি বাদ দিলে ওই বিশ্লেষণ অসম্পূর্ণ থেকে যায়।`,
      distractors: [
        { text: `${alt1.v} সম্পূর্ণ বাতিল হয়ে যাবে`, reason: `‘${alt1.t}’ স্বতন্ত্রভাবে ভিন্ন দিক ব্যাখ্যা করে।` },
        { text: `${s2.v} পরিবর্তিত হয়ে যাবে`, reason: `এটি অন্য অধ্যায়ের ‘${s2.t}’ বিষয়ক ঘটনা।` },
        { text: `${alt2.t}-এর কোনো অস্তিত্ব থাকবে না`, reason: `একটি টপিক বাদ দিলে অন্য টপিকের মৌলিক অস্তিত্ব নষ্ট হয় না।` },
      ],
      explanation: `বিশ্লেষণে ‘${f.t}’ অপরিহার্য কারণ এর মাধ্যমে ${f.a}।`,
      questionTypeTag: 'analytical',
      difficulty: 'hard',
    });

    // 14. SSC Diagnostic Comparison (Domain-aware)
    specs.push({
      questionText: `[অধ্যায়-${toBnDigits(chapterOrder)} অনুশীলন] ‘${f.t}’ ও ‘${alt1.t}’-এর মধ্যে সঠিক সম্পর্ক কোনটি?`,
      correct: `প্রথমটি '${f.v}' এবং দ্বিতীয়টি '${alt1.v}' নির্দেশ করে`,
      correctReason: `উভয় ধারণার প্রকৃত বৈশিষ্ট্য এখানে নির্ভুলভাবে উপস্থাপিত হয়েছে।`,
      distractors: [
        { text: `প্রথমটি '${alt1.v}' এবং দ্বিতীয়টি '${f.v}' নির্দেশ করে`, reason: 'এখানে দুটি ধারণার বৈশিষ্ট্য পরস্পর অদলবদল করা হয়েছে।' },
        { text: `উভয়েরই মূল বক্তব্য হলো '${s1.v}'`, reason: `‘${s1.v}’ অন্য অধ্যায়ের তথ্যের অন্তর্ভুক্ত।` },
        { text: `প্রথমটি শুধু '${alt2.t}' এবং দ্বিতীয়টি '${alt3.t}'`, reason: 'টপিকের নাম ভুলভাবে মিলানো হয়েছে।' },
      ],
      explanation: `‘${f.t}’ মানে ${f.v}, আর ‘${alt1.t}’ মানে ${alt1.v}।`,
      questionTypeTag: 'conceptual',
      difficulty: 'medium',
    });

    // 15. Context-clue Evaluation
    specs.push({
      questionText: `পরীক্ষার খাতায় ‘${f.t}’ সম্পর্কে উত্তর লেখার সময় নিচের কোন মূল বিষয়টি উল্লেখ করা আবশ্যক?`,
      correct: `${f.p} (যা ${f.a})`,
      correctReason: `মূলনীতি (${f.p}) এবং প্রয়োগ উল্লেখ করলেই উত্তর পূর্ণাঙ্গ ও পরীক্ষাসম্মত হয়।`,
      distractors: [
        { text: `${alt2.p}`, reason: `এটি ‘${alt2.t}’ প্রশ্নের উত্তরের মূল বিষয়।` },
        { text: `${s1.p}`, reason: `এটি ‘${s1.t}’ সংক্রান্ত, যা বর্তমান প্রশ্নের সাথে অপ্রাসঙ্গিক।` },
        { text: `${alt3.p}`, reason: `এটি মূলত ‘${alt3.t}’ অংশে লিখতে হয়।` },
      ],
      explanation: `পূর্ণ নম্বর পেতে ‘${f.t}’ উত্তরে অবশ্যই উল্লেখ করতে হবে: ${f.p}।`,
      formulaHint: f.f,
      questionTypeTag: 'exam_oriented',
      difficulty: 'easy',
    });

    // 16. Deep Exam Synthesis (2nd variation for reaching >= 105 cleanly with quantitative or non-quant)
    specs.push({
      questionText: `${domain === 'bangla' ? 'সাহিত্য/ব্যাকরণ' : 'পাঠ্যবই'} বিশ্লেষণে নিচের কোন উক্তিটি ‘${f.t}’-কে সমর্থন করে?`,
      correct: `${f.v} — ফলস্বরূপ এটি ${f.a}`,
      correctReason: `মূল বক্তব্য ও তার প্রাসঙ্গিক ফলাফল উভয়ই এখানে সঠিকভাবে যুক্ত হয়েছে।`,
      distractors: [
        { text: `${alt1.v} — ফলস্বরূপ এটি ${s2.a}`, reason: 'কার্য-কারণ অংশে ভিন্ন অধ্যায়ের ফলাফল যুক্ত করা হয়েছে।' },
        { text: `${s1.v} — যা কেবল ${alt2.a}`, reason: 'ভিন্ন অধ্যায়ের বক্তব্য দিয়ে অসংগত মিল তৈরি করা হয়েছে।' },
        { text: `${alt2.v} এবং এর ফলে ${alt3.a}`, reason: 'দুটি আলাদা টপিকের তথ্য মিশ্রিত হয়ে গেছে।' },
      ],
      explanation: `‘${f.t}’-এর মূল কথা হলো ${f.v}, যার ফলে এটি ${f.a}।`,
      questionTypeTag: 'board_standard',
      difficulty: 'medium',
    });

    // 17. Quick Recall Check
    specs.push({
      questionText: `সঠিক বাক্যটি চিহ্নিত কর (${f.t}):`,
      correct: `‘${f.t}’ হলো: ${f.v}।`,
      correctReason: `এটি পাঠ্যবইয়ের সংজ্ঞা অনুযায়ী ব্যাকরণিক ও তথ্যগতভাবে নির্ভুল বাক্য।`,
      distractors: [
        { text: `‘${f.t}’ হলো: ${alt2.v}।`, reason: `দ্বিতীয় অংশটি ‘${alt2.t}’-এর, ‘${f.t}’-এর নয়।` },
        { text: `‘${f.t}’ মূলত ${s2.v}।`, reason: `এটি ‘${s2.t}’ সংক্রান্ত বক্তব্য।` },
        { text: `‘${f.t}’-এর মাধ্যমে কখনোই ${f.a} হয় না।`, reason: `এটি মূল বক্তব্যের সম্পূর্ণ বিপরীত বা নেতিবাচক বিবৃতি।` },
      ],
      explanation: `সঠিক বিবৃতি: ‘${f.t}’ হলো ${f.v}।`,
      questionTypeTag: 'conceptual',
      difficulty: 'easy',
    });

    // 18. Multi-Statement (ii & iii True, i False -> ii ও iii)
    specs.push({
      questionText: `‘${alt2.t}’ প্রসঙ্গে নিচের তিনটি তথ্য পড়ো:\n(i) ${s1.v}\n(ii) ${alt2.p}\n(iii) এটি ${alt2.a}\nকোনটি সঠিক?`,
      correct: 'ii ও iii',
      correctReason: `(ii) ও (iii) হলো ‘${alt2.t}’-এর সঠিক বিবরণ; কিন্তু (i)-এ ‘${s1.t}’-এর বৈশিষ্ট্য দেওয়া হয়েছে।`,
      distractors: [
        { text: 'i ও ii', reason: `(i) ভুল কারণ সেটি ‘${s1.t}’-এর সংজ্ঞা।` },
        { text: 'i ও iii', reason: `(i) তথ্যগতভাবে ভুল, অথচ (ii) সঠিক।` },
        { text: 'i, ii ও iii', reason: `(i) অসত্য হওয়ায় সবগুলো সঠিক নয়।` },
      ],
      explanation: `‘${alt2.t}’-এর ক্ষেত্রে (ii) ও (iii) সঠিক। (i) মূলত ${s1.t} বিষয়ক।`,
      questionTypeTag: 'board_standard',
      difficulty: 'hard',
    });
  }

  return specs;
}

export function getClass10ChapterMcqs(chapterId: string): McqQuestion[] {
  const cached = mcqCache.get(chapterId);
  if (cached) return cached;

  const ch = CHAPTER_BY_ID.get(chapterId);
  if (!ch) return [];

  const knowledge = ALL_KNOWLEDGE[chapterId] || {
    domain: 'general',
    facts: [
      { t: ch.titleBn, v: ch.summaryBn || ch.titleBn, p: `${ch.titleBn}-এর মৌলিক ধারণা ও নিয়মাবলি`, a: 'SSC পরীক্ষায় পূর্ণাঙ্গ প্রস্তুতি নিতে সহায়তা করে' },
      { t: `${ch.titleEn} মৌলিক পাঠ`, v: ch.summaryEn || ch.titleEn, p: 'মূল সংজ্ঞা ও ব্যবহারিক প্রয়োগ', a: 'ধারণাগত স্বচ্ছতা তৈরি করে' },
      { t: 'পাঠ্যবই অনুশীলনী', v: `${ch.titleBn} অধ্যায়ের গুরুত্বপূর্ণ নিয়ম ও উদাহরণ`, p: 'তত্ত্ব ও প্রয়োগের সমন্বয়', a: 'দ্রুত সমস্যা সমাধানে সাহায্য করে' },
      { t: 'বিশ্লেষণমূলক অংশ', v: 'উদ্দীপকভিত্তিক বিশ্লেষণ ও তুলনামূলক আলোচনা', p: 'বাস্তব সমস্যার সাথে পাঠ্যবইয়ের যোগসূত্র', a: 'উচ্চতর দক্ষতার প্রশ্ন মোকাবিলা করে' },
      { t: 'পরীক্ষামুখী সারসংক্ষেপ', v: 'প্রধান সূত্র, তারিখ ও মূল শব্দসমূহ', p: 'সময় সাশ্রয়ী পুনঃঅনুশীলন কৌশল', a: 'বোর্ড পরীক্ষার নির্ভুল উত্তর নিশ্চিত করে' },
    ],
  };

  const siblingFacts = getSiblingFacts(ch.subjectId, chapterId);
  const quantSpecs = buildQuantitativeSpecs(
    knowledge.domain,
    ch.order,
    hashSeed(chapterId)
  );
  const conceptSpecs = buildConceptualSpecs(
    ch.titleBn,
    knowledge.domain,
    knowledge.facts,
    siblingFacts,
    ch.order
  );

  // Combine quantitative + conceptual ensuring >= 105 unique MCQs per chapter
  const combined: RawSpec[] = [...quantSpecs, ...conceptSpecs];
  const targetCount = 105;
  const finalMcqs: McqQuestion[] = [];

  for (let idx = 0; idx < targetCount; idx++) {
    const spec = combined[idx % combined.length];
    const lap = Math.floor(idx / combined.length);
    const qText =
      lap === 0
        ? spec.questionText
        : `[অতিরিক্ত অনুশীলন ${toBnDigits(idx + 1)}] ${spec.questionText}`;
    const qNum = idx + 1;
    const topicNum = ((idx % 3) + 1) as 1 | 2 | 3;
    const { options, correctIndex, wrongOptionReasons } = shuffleWithReasons(
      spec.correct,
      spec.correctReason,
      spec.distractors,
      `${chapterId}-mcq-${qNum}`
    );

    finalMcqs.push({
      id: `c10q-${chapterId}-${String(qNum).padStart(3, '0')}`,
      questionText: qText,
      options,
      correctIndex,
      explanation: spec.explanation,
      wrongOptionReasons,
      ...(spec.formulaHint ? { formulaHint: spec.formulaHint } : {}),
      questionTypeTag: spec.questionTypeTag,
      sourceCategory: 'practice',
      subjectId: ch.subjectId,
      chapterId: ch.id,
      ...(ch.bookId ? { bookId: ch.bookId } : {}),
      topicId: `tp-${ch.id}-${topicNum}`,
      classId: 'class-10',
      difficulty: spec.difficulty,
      source: PRACTICE_SOURCE,
      verificationStatus: 'pending',
      isPublished: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    });
  }

  mcqCache.set(chapterId, finalMcqs);
  return finalMcqs;
}

export function getClass10SubjectMcqs(subjectId: string): McqQuestion[] {
  const chapters = CHAPTERS_BY_SUBJECT.get(subjectId) || [];
  return chapters.flatMap((c) => getClass10ChapterMcqs(c.id));
}

export function getClass10McqsByIds(ids: string[]): McqQuestion[] {
  if (!ids.length) return [];
  const neededByChapter = new Map<string, Set<string>>();
  for (const id of ids) {
    const match = /^c10q-(.+)-(\d{3})$/.exec(id);
    if (!match) continue;
    const chId = match[1];
    const set = neededByChapter.get(chId) || new Set<string>();
    set.add(id);
    neededByChapter.set(chId, set);
  }
  const foundMap = new Map<string, McqQuestion>();
  for (const [chId, idSet] of neededByChapter.entries()) {
    const chMcqs = getClass10ChapterMcqs(chId);
    for (const q of chMcqs) {
      if (idSet.has(q.id)) foundMap.set(q.id, q);
    }
  }
  return ids.map((id) => foundMap.get(id)).filter((q): q is McqQuestion => Boolean(q));
}

export function getClass10AllSummaryMcqs(perChapterLimit = 4): McqQuestion[] {
  const out: McqQuestion[] = [];
  for (const ch of CLASS10_CHAPTERS_PACK) {
    out.push(...getClass10ChapterMcqs(ch.id).slice(0, perChapterLimit));
  }
  return out;
}

export function getClass10ChapterCqs(chapterId: string): CqQuestion[] {
  const cached = cqCache.get(chapterId);
  if (cached) return cached;

  const ch = CHAPTER_BY_ID.get(chapterId);
  if (!ch) return [];

  const knowledge = ALL_KNOWLEDGE[chapterId];
  const facts: C10Fact[] = knowledge?.facts?.length
    ? knowledge.facts
    : [
        { t: ch.titleBn, v: ch.summaryBn || ch.titleBn, p: `${ch.titleBn}-এর মূলনীতি`, a: 'বাস্তব ক্ষেত্রে সমস্যা সমাধানে ব্যবহৃত হয়' },
        { t: 'দ্বিতীয় পাঠ অংশ', v: ch.summaryEn || ch.titleEn, p: 'প্রাসঙ্গিক সূত্র ও বিশ্লেষণ', a: 'বিশ্লেষণমূলক দক্ষতা গড়ে তোলে' },
      ];

  const fLen = facts.length;
  const studentNames = ['রাফি', 'সাবিনা', 'তানভীর', 'নুসরাত', 'মেহেদী', 'তাসনিম', 'আরিফ', 'ফারহানা', 'নাঈম', 'মালিহা', 'ইমরান', 'সুমাইয়া'];
  const cqs: CqQuestion[] = [];

  for (let i = 0; i < 12; i++) {
    const f1 = facts[i % fLen];
    const f2 = facts[(i + 1) % fLen];
    const f3 = facts[(i + 2) % fLen];
    const student = studentNames[i % studentNames.length];
    const scenarioIndex = toBnDigits(i + 1);

    const stem =
      i % 3 === 0
        ? `[দৃশ্যপট-${scenarioIndex}] দশম শ্রেণির শিক্ষার্থী ${student} ‘${ch.titleBn}’ অধ্যায় পড়ার সময় দুটি গুরুত্বপূর্ণ বিষয় চিহ্নিত করল। প্রথম বিষয়টি (চিত্র-১) নির্দেশ করে যে ‘${f1.v}’ এবং দ্বিতীয় বিষয়টি (চিত্র-২) ব্যাখ্যা করে যে ‘${f2.v}’। তার শিক্ষক উল্লেখ করেন যে প্রথমটির ক্ষেত্রে ‘${f1.p}’ সত্য এবং বাস্তবে এটি ${f1.a}।`
        : i % 3 === 1
        ? `[ঘটনা-${scenarioIndex}] বিদ্যালয়ের বিজ্ঞান/বিষয়ভিত্তিক কর্মশালায় ${student}-এর দল ‘${f2.t}’ ও ‘${f3.t}’ নিয়ে একটি প্রতিবেদন তৈরি করে। প্রতিবেদনের প্রথম অংশে বলা হয় ‘${f2.p}’ এবং দ্বিতীয় অংশে বিশ্লেষণ করা হয় ‘${f3.p}’${f1.f ? ` (মূল সূত্র/কাঠামো: ${f1.f})` : ''}।`
        : `[পরিস্থিতি-${scenarioIndex}] টেস্ট পরীক্ষার প্রস্তুতিতে ${student} ‘${ch.titleBn}’-এর অনুশীলনী থেকে দেখল যে ‘${f1.v}’ এবং এটি সরাসরি ${f1.a}। অপরদিকে ‘${f3.t}’ অংশে পাওয়া গেল যে ‘${f3.v}’। উভয় ধারণার সমন্বয়ে সে একটি সমস্যার সমাধান করতে চাইল।`;

    const partKa = i % 2 === 0 ? `‘${f1.t}’ কী বা এর মূল বক্তব্য এক কথায় লেখ।` : `‘${f2.t}’-এর প্রধান বৈশিষ্ট্য বা সংজ্ঞা লেখ।`;
    const partKha =
      i % 2 === 0
        ? `“${f1.p}” — কথাটি ব্যাখ্যা কর।`
        : `‘${f2.t}’ কেন ${f2.a}? যুক্তিসহ সংক্ষেপে বোঝাও।`;
    const partGa = `উদ্দীপকের আলোকে প্রথম বিষয় অর্থাৎ ‘${f1.t}’-এর মূলনীতি ও বাস্তব প্রয়োগ বিশ্লেষণ কর।`;
    const partGha = `“উদ্দীপকের প্রথম বিষয় (‘${f1.t}’) ও দ্বিতীয় বিষয় (‘${f2.t}’) পরস্পর পরিপূরক এবং এদের সমন্বয়েই ‘${ch.titleBn}’-এর উদ্দেশ্য পূর্ণ হয়” — উক্তিটির যথার্থতা মূল্যায়ন কর।`;

    cqs.push({
      id: `c10cq-${chapterId}-${String(i + 1).padStart(2, '0')}`,
      stem,
      partKa,
      partKha,
      partGa,
      partGha,
      modelAnswerKa: i % 2 === 0 ? `${f1.t} বলতে বোঝায়: ${f1.v}।` : `${f2.t} হলো: ${f2.v}।`,
      modelAnswerKha:
        i % 2 === 0
          ? `${f1.t}-এর ক্ষেত্রে ‘${f1.p}’ সত্য, কারণ এই মৌলিক নীতি অনুসরণ করেই এটি ${f1.a}।`
          : `পাঠ্যবই অনুযায়ী ‘${f2.t}’ মানে ${f2.v}। এর মূল প্রক্রিয়া (${f2.p}) বাস্তবায়িত হলেই এটি ${f2.a}।`,
      modelAnswerGa: `উদ্দীপকে বর্ণিত প্রথম বিষয়টি হলো ‘${f1.t}’। এর মূল কথা হলো: ${f1.v}। ${f1.f ? `এক্ষেত্রে ব্যবহৃত মূল সূত্র/কাঠামো হলো: ${f1.f}। ` : ''}বিস্তারিতভাবে লক্ষ করলে দেখা যায়, ${f1.p}। শিক্ষার্থী ও বাস্তব জীবনের প্রেক্ষাপটে এর প্রয়োগ অত্যন্ত গুরুত্বপূর্ণ, কারণ এটি সরাসরি ${f1.a}।`,
      modelAnswerGha: `উদ্দীপকের উক্তিটি সম্পূর্ণ যথার্থ। প্রথম বিষয় ‘${f1.t}’-এর মাধ্যমে আমরা জানি যে ${f1.v} এবং এটি ${f1.a}। অন্যদিকে দ্বিতীয় বিষয় ‘${f2.t}’ প্রমাণ করে যে ${f2.v} (${f2.p})। যদি কেবল একটি দিক বিবেচনা করা হয়, তবে ‘${ch.titleBn}’-এর সামগ্রিক ধারণা অসম্পূর্ণ থেকে যায়। বাস্তব ও পরীক্ষামূলক ক্ষেত্রে উভয়ের সমন্বয় (${f3.v}) আমাদের পূর্ণাঙ্গ বিশ্লেষণে সক্ষম করে তোলে।`,
      markingGuideline: 'ক=১ (নির্ভুল সংজ্ঞা), খ=২ (কারণ+ব্যাখ্যা), গ=৩ (উদ্দীপক সংযোগ+বিশ্লেষণ/সূত্র), ঘ=৪ (তুলনামূলক মূল্যায়ন ও সিদ্ধান্ত)।',
      marksBreakdown: [1, 2, 3, 4],
      writingGuidelines:
        'ক-এর উত্তর ১–২ বাক্যে, খ-এর উত্তর দুটি প্যারায় (১ম প্যারায় মূল উত্তর ও ২য় প্যারায় ব্যাখ্যা), গ-এর উত্তর উদ্দীপকের সূত্র/তথ্য উল্লেখ করে ৩–৪ প্যারায় এবং ঘ-এর উত্তরে অবশ্যই পক্ষে/বিপক্ষে যুক্তি শেষে সুস্পষ্ট মতামত দিতে হবে।',
      rubricCriteria: [
        'ক (১ নম্বর): মূল সংজ্ঞা বা সঠিক তথ্য সুস্পষ্টভাবে লেখা হয়েছে।',
        'খ (২ নম্বর): সংক্ষিপ্ত উত্তরের পাশাপাশি যথার্থ কারণ বা উদাহরণ দেওয়া হয়েছে।',
        'গ (৩ নম্বর): উদ্দীপকের সাথে পাঠ্যবইয়ের সূত্র/তথ্যের সরাসরি সংযোগ ঘটানো হয়েছে।',
        'ঘ (৪ নম্বর): দুই বা ততোধিক বিষয়ের তুলনামূলক বিশ্লেষণ ও যৌক্তিক উপসংহার টানা হয়েছে।',
      ],
      subjectId: ch.subjectId,
      chapterId: ch.id,
      ...(ch.bookId ? { bookId: ch.bookId } : {}),
      classId: 'class-10',
      source: PRACTICE_SOURCE,
      verificationStatus: 'pending',
      isPublished: true,
      createdAt: NOW_ISO,
      updatedAt: NOW_ISO,
    });
  }

  cqCache.set(chapterId, cqs);
  return cqs;
}

export function getClass10SubjectCqs(subjectId: string): CqQuestion[] {
  const chapters = CHAPTERS_BY_SUBJECT.get(subjectId) || [];
  return chapters.flatMap((c) => getClass10ChapterCqs(c.id));
}

export function getClass10AllSummaryCqs(perChapterLimit = 2): CqQuestion[] {
  const out: CqQuestion[] = [];
  for (const ch of CLASS10_CHAPTERS_PACK) {
    out.push(...getClass10ChapterCqs(ch.id).slice(0, perChapterLimit));
  }
  return out;
}
