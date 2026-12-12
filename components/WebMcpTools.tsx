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

type ModelContext = {
  registerTool: (tool: RegisteredTool, options?: { signal?: AbortSignal }) => void | Promise<void>;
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

    void Promise.resolve(modelContext.registerTool(tool, { signal: controller.signal })).catch(() => {
      // WebMCP is an optional browser capability; the page remains usable if registration fails.
    });

    return () => controller.abort();
  }, []);

  return null;
}
