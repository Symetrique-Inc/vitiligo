'use client';

import { useEffect } from 'react';

type SitePage = {
  title: string;
  url: string;
  topics: string[];
};

type RegisteredTool = {
  name: string;
  title: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, { type: string; description: string }>;
    required: string[];
  };
  execute: (input: { topic: string }) => Promise<{ pages: SitePage[] }>;
};

type FaqSearchTool = Omit<RegisteredTool, 'execute' | 'inputSchema'> & {
  inputSchema: {
    type: 'object';
    properties: Record<string, { type: string; description: string }>;
    required: string[];
  };
  annotations: { readOnlyHint: boolean };
  execute: (input: { query: string; limit?: number }) => Promise<unknown>;
};

type ModelContext = {
  registerTool: (tool: RegisteredTool | FaqSearchTool, options?: { signal?: AbortSignal }) => void | Promise<void>;
};

const SITE_PAGES: SitePage[] = [
  { title: 'Understand vitiligo', url: '/understand-vitiligo', topics: ['understand', 'causes', 'symptoms', 'types', 'biology'] },
  { title: 'How melanocytes work', url: '/understand-vitiligo/biology', topics: ['melanocytes', 'biology', 'pigment'] },
  { title: 'Treatment and care', url: '/treatment-and-care', topics: ['treatment', 'care', 'phototherapy', 'creams'] },
  { title: 'Living with vitiligo', url: '/living-with-vitiligo', topics: ['living', 'daily life', 'wellbeing', 'sun care'] },
  { title: 'Frequently asked questions', url: '/faqs', topics: ['faq', 'questions', 'answers'] },
  { title: 'Resources and support', url: '/resources', topics: ['resources', 'support', 'community'] },
  { title: 'Contact OneVitiligo', url: '/contact', topics: ['contact', 'inquiry', 'email'] },
];

export function WebMcpTools() {
  useEffect(() => {
    const modelContext = (document as Document & { modelContext?: ModelContext }).modelContext
      ?? (navigator as Navigator & { modelContext?: ModelContext }).modelContext;

    if (!modelContext || typeof modelContext.registerTool !== 'function') return;

    const controller = new AbortController();
    const tool: RegisteredTool = {
      name: 'find_onevitiligo_pages',
      title: 'Find OneVitiligo information pages',
      description:
        'Find relevant public OneVitiligo educational pages by topic. This tool only returns page titles and URLs; it does not provide medical advice or submit forms.',
      inputSchema: {
        type: 'object',
        properties: {
          topic: {
            type: 'string',
            description: 'A topic such as vitiligo symptoms, treatment, living with vitiligo, support, or contact.',
          },
        },
        required: ['topic'],
      },
      execute: async ({ topic }) => {
        const query = topic.trim().toLowerCase();
        const matches = SITE_PAGES.filter((page) =>
          page.topics.some((keyword) => keyword.includes(query) || query.includes(keyword)),
        );

        return {
          pages: (matches.length > 0 ? matches : SITE_PAGES).map((page) => ({
            ...page,
            url: new URL(page.url, window.location.origin).toString(),
          })),
        };
      },
    };

    // Searches the FAQ answers. The FAQ data is loaded only when an agent calls the tool,
    // so visitors download nothing extra. Same search as the MCP server at /api/mcp.
    const faqTool: FaqSearchTool = {
      name: 'search_vitiligo_faqs',
      title: 'Search vitiligo FAQs',
      description:
        "Search OneVitiligo's plain-language answers to common vitiligo questions (diagnosis, treatment, creams, light therapy, diet, children, pregnancy, daily life). Returns matching questions, answers and source links. Educational information, not medical advice.",
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'The question or keywords, for example "is vitiligo contagious".' },
          limit: { type: 'number', description: 'How many answers to return (1-10, default 5).' },
        },
        required: ['query'],
      },
      annotations: { readOnlyHint: true },
      execute: async ({ query, limit }) => {
        const { runSiteTool } = await import('@/lib/siteTools');
        return runSiteTool('search_vitiligo_faqs', { query, limit })?.structuredContent;
      },
    };

    // WebMCP is an optional browser capability: a tool the browser rejects, whether it throws
    // or returns a failed promise, must never break the page or stop the other tool.
    for (const registered of [tool, faqTool]) {
      try {
        void Promise.resolve(modelContext.registerTool(registered, { signal: controller.signal })).catch(() => {});
      } catch {
        /* ignore */
      }
    }

    return () => controller.abort();
  }, []);

  return null;
}
