import type { NextRequest } from 'next/server';
import { runSiteTool, SITE_TOOLS } from '@/lib/siteTools';

/**
 * A small, read-only MCP server (Streamable HTTP transport, stateless, JSON responses) so AI
 * agents can search OneVitiligo's FAQs and list its guides. Described by the server card at
 * /.well-known/mcp/server-card.json. It only reads public site content and stores nothing.
 */

const SERVER_INFO = { name: 'onevitiligo', title: 'OneVitiligo', version: '1.0.0' };
const SUPPORTED_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const INSTRUCTIONS =
  'OneVitiligo is a plain-language educational website about vitiligo from Symetrique. Use search_vitiligo_faqs to find answers to common questions and list_onevitiligo_guides to find the right guide. Answers are educational information, not medical advice; always cite the source URL.';

const HEADERS = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };

type JsonRpcRequest = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };

const result = (id: JsonRpcRequest['id'], value: unknown) => ({ jsonrpc: '2.0', id: id ?? null, result: value });
const error = (id: JsonRpcRequest['id'], code: number, message: string) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });

function handle(msg: JsonRpcRequest) {
  const { id, method, params = {} } = msg;
  if (msg.jsonrpc !== '2.0' || typeof method !== 'string') return error(id, -32600, 'Invalid request');

  switch (method) {
    case 'initialize': {
      const requested = String(params.protocolVersion ?? '');
      return result(id, {
        protocolVersion: SUPPORTED_VERSIONS.includes(requested) ? requested : SUPPORTED_VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      });
    }
    case 'ping':
      return result(id, {});
    case 'tools/list':
      return result(id, { tools: SITE_TOOLS });
    case 'tools/call': {
      const name = String(params.name ?? '');
      const args = (params.arguments ?? {}) as Record<string, unknown>;
      if (name === 'search_vitiligo_faqs' && !String(args.query ?? '').trim()) {
        return result(id, { content: [{ type: 'text', text: 'Please give a question or keywords in "query".' }], isError: true });
      }
      const output = runSiteTool(name, args);
      return output ? result(id, output) : error(id, -32602, `Unknown tool: ${name}`);
    }
    default:
      return error(id, -32601, `Method not found: ${method}`);
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(error(null, -32700, 'Parse error'), { status: 400, headers: HEADERS });
  }

  const messages = (Array.isArray(body) ? body : [body]) as JsonRpcRequest[];
  if (messages.length > 20) return Response.json(error(null, -32600, 'Too many messages'), { status: 400, headers: HEADERS });

  // Notifications (no id) get no response body.
  const replies = messages.filter((m) => m && m.id !== undefined && m.id !== null).map(handle);
  if (!replies.length) return new Response(null, { status: 202, headers: HEADERS });
  return Response.json(Array.isArray(body) ? replies : replies[0], { headers: HEADERS });
}

/** This server sends no server-initiated messages, so there is no event stream to open. */
export function GET() {
  return new Response(JSON.stringify({ name: SERVER_INFO.name, transport: 'streamable-http', method: 'POST' }), {
    status: 405,
    headers: { ...HEADERS, Allow: 'POST' },
  });
}

/** Stateless server: there is no session to delete. */
export function DELETE() {
  return new Response(null, { status: 405, headers: { ...HEADERS, Allow: 'POST' } });
}
