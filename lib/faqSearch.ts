import type { FaqCategory, FaqItem } from '@/data/faqData';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'with', 'for', 'of', 'in', 'on', 'to',
  'is', 'are', 'am', 'was', 'were', 'do', 'does', 'did', 'can', 'could',
  'should', 'would', 'will', 'i', 'me', 'my', 'you', 'your', 'it', 'its',
  'if', 'why', 'how', 'what', 'when', 'where', 'which', 'who', 'about',
  'from', 'by', 'at', 'than', 'that', 'this', 'these', 'those', 'as',
  'be', 'been', 'being', 'has', 'have', 'had', 'not', 'no', 'yes',
  'very', 'much', 'more', 'most', 'some', 'any',
]);

const SYNONYM_GROUPS: string[][] = [
  ['heal', 'heals', 'healing', 'improve', 'improving', 'improvement', 'repigment', 'repigmentation', 'recover', 'recovery', 'respond', 'responding'],
  ['fast', 'faster', 'fastest', 'quick', 'quickly', 'rapid', 'rapidly'],
  ['safe', 'safety', 'safely', 'harmless', 'risk'],
  ['child', 'children', 'kid', 'kids', 'pediatric', 'paediatric', 'son', 'daughter'],
  ['pregnant', 'pregnancy', 'conceive', 'conception', 'fertility', 'fetal', 'postpartum'],
  ['stress', 'stressed', 'stressful', 'anxiety', 'anxious', 'emotional', 'distress', 'trauma', 'depression'],
  ['trigger', 'triggers', 'triggered', 'flare', 'precipitate'],
  ['cure', 'cured', 'curable', 'permanent', 'reversal', 'reverse'],
  ['milk', 'dairy', 'curd', 'yogurt', 'dahi'],
  ['fish', 'seafood'],
  ['phototherapy', 'nbuvb', 'uvb', 'light', 'lamp', 'cabin', 'sunlight'],
  ['ruxolitinib', 'opzelura', 'jak', 'tofacitinib', 'baricitinib'],
  ['cream', 'creams', 'ointment', 'topical', 'lotion', 'gel'],
  ['tablet', 'tablets', 'pill', 'pills', 'oral', 'medicine', 'medication'],
  ['steroid', 'steroids', 'corticosteroid', 'betamethasone', 'mometasone', 'clobetasol', 'omp'],
  ['tacrolimus', 'protopic', 'pimecrolimus', 'elidel', 'calcineurin'],
  ['patch', 'patches', 'spot', 'spots', 'white', 'safed', 'daag', 'leukoderma', 'depigmented', 'depigmentation'],
  ['contagious', 'infectious', 'spread', 'spreading', 'touch', 'touching'],
  ['dye', 'dyes', 'hair', 'ppd', 'henna', 'mehendi', 'makeup', 'camouflage'],
  ['sunscreen', 'sunblock', 'spf', 'sunburn', 'sun'],
  ['relapse', 'return', 'returns', 'returning', 'reappear'],
  ['graft', 'grafting', 'surgery', 'surgical', 'transplant'],
  ['ayurvedic', 'herbal', 'babchi', 'bakuchi', 'homeopathy', 'natural'],
];

const SYNONYM_MAP = new Map<string, string[]>();
for (const group of SYNONYM_GROUPS) {
  for (const term of group) {
    const existing = SYNONYM_MAP.get(term) || [];
    for (const alt of group) {
      if (alt !== term && !existing.includes(alt)) {
        existing.push(alt);
      }
    }
    SYNONYM_MAP.set(term, existing);
  }
}

export function normalizeFaqText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[’'`]/g, '')
    .replace(/[^\p{L}\p{M}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getStems(token: string): string[] {
  const stems = new Set<string>([token]);
  if (!/^[a-z]+$/.test(token) || token.length < 4) {
    return Array.from(stems);
  }

  if (token === 'safety') stems.add('safe');
  if (token.endsWith('ies') && token.length > 4) stems.add(`${token.slice(0, -3)}y`);
  if (token.endsWith('ness') && token.length > 6) stems.add(token.slice(0, -4));
  if (token.endsWith('ing') && token.length > 5) {
    stems.add(token.slice(0, -3));
    stems.add(`${token.slice(0, -3)}e`);
  }
  if (token.endsWith('ed') && token.length > 4) {
    stems.add(token.slice(0, -2));
    stems.add(token.slice(0, -1));
  }
  if (token.endsWith('er') && token.length > 5) {
    stems.add(token.slice(0, -2));
    stems.add(token.slice(0, -1));
  }
  if (token.endsWith('est') && token.length > 5) {
    stems.add(token.slice(0, -3));
    stems.add(token.slice(0, -2));
  }
  if (token.endsWith('es') && token.length > 4) stems.add(token.slice(0, -2));
  if (token.endsWith('s') && token.length > 3 && !token.endsWith('ss')) {
    stems.add(token.slice(0, -1));
  }

  return Array.from(stems);
}

function getSynonymAlternatives(stems: string[]): string[] {
  const alts = new Set<string>();
  for (const s of stems) {
    const mapped = SYNONYM_MAP.get(s);
    if (mapped) {
      for (const alt of mapped) {
        if (!stems.includes(alt)) {
          alts.add(alt);
        }
      }
    }
  }
  return Array.from(alts);
}

interface NormalizedFields {
  question: string;
  questionWords: string[];
  keywords: string;
  keywordWords: string[];
  body: string;
  bodyWords: string[];
  category: string;
  categoryWords: string[];
}

function buildNormalizedFields(
  item: FaqItem,
  categoryTitle: string,
  translate?: (text: string) => string,
): NormalizedFields {
  const tr = translate || ((s: string) => s);

  const qEn = item.question;
  const qTr = tr(item.question);
  const question = normalizeFaqText(qTr !== qEn ? `${qEn} ${qTr}` : qEn);

  const kwEn = item.keywords.join(' ');
  const kwTr = item.keywords.map((k) => tr(k)).join(' ');
  const keywords = normalizeFaqText(kwTr !== kwEn ? `${kwEn} ${kwTr}` : kwEn);

  const bodyParts = [
    ...item.answer,
    ...(item.medicalAdvice ? [item.medicalAdvice] : []),
  ];
  const bodyEn = bodyParts.join(' ');
  const bodyTr = bodyParts.map((p) => tr(p)).join(' ');
  const body = normalizeFaqText(bodyTr !== bodyEn ? `${bodyEn} ${bodyTr}` : bodyEn);

  const catTr = categoryTitle ? tr(categoryTitle) : '';
  const category = normalizeFaqText(
    catTr && catTr !== categoryTitle ? `${categoryTitle} ${catTr}` : categoryTitle,
  );

  return {
    question,
    questionWords: question ? question.split(' ') : [],
    keywords,
    keywordWords: keywords ? keywords.split(' ') : [],
    body,
    bodyWords: body ? body.split(' ') : [],
    category,
    categoryWords: category ? category.split(' ') : [],
  };
}

function hasWordMatch(words: string[], text: string, terms: string[], allowSubstring: boolean): 'exact' | 'prefix' | 'substring' | null {
  for (const term of terms) {
    if (words.includes(term)) return 'exact';
  }
  for (const term of terms) {
    if (words.some((w) => w.startsWith(term))) return 'prefix';
  }
  if (allowSubstring) {
    for (const term of terms) {
      if (term.length >= 2 && text.includes(term)) return 'substring';
    }
  }
  return null;
}

export function searchFaqItems(
  items: FaqItem[],
  rawQuery: string,
  translate?: (text: string) => string,
  categories?: FaqCategory[],
): FaqItem[] {
  const normalizedQuery = normalizeFaqText(rawQuery);
  if (!normalizedQuery) return items;

  const rawTokens = normalizedQuery.split(' ').filter(Boolean);
  const filteredTokens = rawTokens.filter((tok) => !STOP_WORDS.has(tok));
  const queryTokens = filteredTokens.length > 0 ? filteredTokens : rawTokens;

  const categoryTitleMap = new Map<string, string>();
  if (categories) {
    for (const cat of categories) {
      categoryTitleMap.set(cat.id, cat.title);
    }
  }

  const tokenSpecs = queryTokens.map((tok) => {
    const stems = getStems(tok);
    const synonyms = getSynonymAlternatives(stems);
    return { tok, stems, synonyms };
  });

  const strictMatches: { item: FaqItem; score: number; index: number }[] = [];
  const partialMatches: { item: FaqItem; score: number; matchedCount: number; index: number }[] = [];

  items.forEach((item, index) => {
    const fields = buildNormalizedFields(
      item,
      categoryTitleMap.get(item.category) || '',
      translate,
    );

    let totalScore = 0;
    let matchedCount = 0;

    // Exact phrase boosts
    if (fields.question.includes(normalizedQuery)) totalScore += 120;
    else if (fields.keywords.includes(normalizedQuery)) totalScore += 100;
    else if (fields.body.includes(normalizedQuery)) totalScore += 50;

    for (const { stems, synonyms } of tokenSpecs) {
      let tokenScore = 0;

      // 1. Direct & stem matching (substring allowed for live search-as-you-type)
      const qDirect = hasWordMatch(fields.questionWords, fields.question, stems, true);
      if (qDirect === 'exact') tokenScore += 35;
      else if (qDirect === 'prefix') tokenScore += 28;
      else if (qDirect === 'substring') tokenScore += 20;

      const kwDirect = hasWordMatch(fields.keywordWords, fields.keywords, stems, true);
      if (kwDirect === 'exact') tokenScore += 30;
      else if (kwDirect === 'prefix') tokenScore += 24;
      else if (kwDirect === 'substring') tokenScore += 16;

      const bodyDirect = hasWordMatch(fields.bodyWords, fields.body, stems, true);
      if (bodyDirect === 'exact') tokenScore += 14;
      else if (bodyDirect === 'prefix') tokenScore += 11;
      else if (bodyDirect === 'substring') tokenScore += 8;

      // 2. Synonym matching (only if direct/stem didn't already score in question/keywords/body)
      if (synonyms.length > 0 && tokenScore === 0) {
        if (hasWordMatch(fields.questionWords, fields.question, synonyms, false)) tokenScore += 16;
        if (hasWordMatch(fields.keywordWords, fields.keywords, synonyms, false)) tokenScore += 14;
        if (hasWordMatch(fields.bodyWords, fields.body, synonyms, false)) tokenScore += 7;
      }

      // Boost slightly when category title also aligns with an already-matched item
      if (tokenScore > 0) {
        if (hasWordMatch(fields.categoryWords, fields.category, stems, true)) tokenScore += 6;
        else if (synonyms.length > 0 && hasWordMatch(fields.categoryWords, fields.category, synonyms, false)) {
          tokenScore += 3;
        }
      }

      if (tokenScore > 0) {
        matchedCount += 1;
        totalScore += tokenScore;
      }
    }

    if (matchedCount === tokenSpecs.length) {
      if (item.popular) totalScore += 4;
      strictMatches.push({ item, score: totalScore, index });
    } else if (
      tokenSpecs.length >= 3 &&
      matchedCount >= Math.max(2, Math.ceil(tokenSpecs.length * 0.65))
    ) {
      partialMatches.push({ item, score: totalScore, matchedCount, index });
    }
  });

  if (strictMatches.length > 0) {
    strictMatches.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.index - b.index));
    return strictMatches.map((m) => m.item);
  }

  if (partialMatches.length > 0) {
    partialMatches.sort((a, b) => {
      if (b.matchedCount !== a.matchedCount) return b.matchedCount - a.matchedCount;
      if (b.score !== a.score) return b.score - a.score;
      return a.index - b.index;
    });
    return partialMatches.map((m) => m.item);
  }

  return [];
}
