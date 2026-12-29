import { FAQ_CATEGORIES, FAQ_ITEMS } from '@/data/faqData';
import { ROUTES } from '@/lib/routes';
import { SITE_URL as SITE } from '@/lib/site';

/**
 * Read-only tools that let AI agents look things up on OneVitiligo. Used by the in-browser
 * WebMCP tools (components/WebMcpTools.tsx) and the MCP server (app/api/mcp/route.ts), so
 * both always answer from the same site content. They never change anything.
 */

const DISCLAIMER = 'Educational information from OneVitiligo, not medical advice. Speak to a dermatologist about your own skin.';

export interface ToolDefinition {
  name: string;
  title: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, { type: string; description: string; minimum?: number; maximum?: number }>;
    required?: string[];
    additionalProperties: false;
  };
}

export const SITE_TOOLS: ToolDefinition[] = [
  {
    name: 'search_vitiligo_faqs',
    title: 'Search vitiligo FAQs',
    description:
      'Search OneVitiligo\'s plain-language answers to common vitiligo questions (diagnosis, treatment, creams, light therapy, diet, children, pregnancy, daily life). Returns the best-matching questions with their answers and a link to the FAQ page.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'The question or keywords, for example "is vitiligo contagious" or "tacrolimus side effects".' },
        limit: { type: 'number', description: 'How many answers to return (1-10, default 5).', minimum: 1, maximum: 10 },
      },
      required: ['query'],
      additionalProperties: false,
    },
  },
  {
    name: 'list_onevitiligo_guides',
    title: 'List OneVitiligo guides',
    description:
      'List the guides and pages on OneVitiligo (understanding vitiligo, treatment and care, daily living, journeys for newly noticed patches, children and loved ones, resources) with their titles and URLs.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
];

const STOP_WORDS = new Set(
  'a an and are can do does for from how i in is it me my of on or should the to what when which who why will with you your'.split(' '),
);

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

export interface FaqResult {
  question: string;
  answer: string;
  category: string;
  url: string;
}

export function searchFaqs(query: string, limit = 5): FaqResult[] {
  const wanted = tokens(String(query ?? '')).slice(0, 20);
  const max = Math.min(10, Math.max(1, Math.floor(Number(limit) || 5)));
  if (!wanted.length) return [];
  const categoryTitle = new Map(FAQ_CATEGORIES.map((c) => [c.id, c.title]));

  return FAQ_ITEMS.map((item) => {
    const question = tokens(item.question);
    const keywords = tokens(item.keywords.join(' '));
    const answer = tokens(item.answer.join(' '));
    let score = 0;
    for (const w of wanted) {
      if (question.includes(w)) score += 3;
      if (keywords.some((k) => k === w || k.startsWith(w))) score += 2;
      if (answer.includes(w)) score += 1;
    }
    return { item, score };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map(({ item }) => ({
      question: item.question,
      answer: item.answer.join(' '),
      category: categoryTitle.get(item.category) ?? item.category,
      url: `${SITE}/faqs#${item.id}`,
    }));
}

export interface GuideResult {
  title: string;
  label: string;
  url: string;
}

export function listGuides(): GuideResult[] {
  return ROUTES.map((r) => ({ title: r.title, label: r.label, url: `${SITE}${r.path === '/' ? '' : r.path}` }));
}

/** Runs a tool by name and returns MCP-style content (text plus structured data). */
export function runSiteTool(name: string, args: Record<string, unknown> = {}) {
  if (name === 'search_vitiligo_faqs') {
    const results = searchFaqs(String(args.query ?? ''), Number(args.limit ?? 5));
    const text = results.length
      ? results.map((r, i) => `${i + 1}. ${r.question}\n${r.answer}\nSource: ${r.url}`).join('\n\n') + `\n\n${DISCLAIMER}`
      : `No matching answers found. Browse all questions at ${SITE}/faqs\n\n${DISCLAIMER}`;
    return { content: [{ type: 'text' as const, text }], structuredContent: { results, disclaimer: DISCLAIMER } };
  }
  if (name === 'list_onevitiligo_guides') {
    const guides = listGuides();
    const text = guides.map((g) => `- ${g.label}: ${g.title} (${g.url})`).join('\n');
    return { content: [{ type: 'text' as const, text }], structuredContent: { guides } };
  }
  return null;
}
