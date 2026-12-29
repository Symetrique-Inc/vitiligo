/** Cloudflare Turnstile: a check that the visitor is human. Loaded only when somebody starts a chat. */

interface Turnstile {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
}

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const TIMEOUT_MS = 90_000; // long enough for somebody who has to tick the box

const api = () => (window as unknown as { turnstile?: Turnstile }).turnstile;

let loading: Promise<Turnstile> | null = null;

function load(): Promise<Turnstile> {
  loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => {
      const turnstile = api();
      if (turnstile) resolve(turnstile);
      else reject(new Error('turnstile missing'));
    };
    script.onerror = () => reject(new Error('turnstile blocked'));
    document.head.appendChild(script);
  }).catch((error) => {
    loading = null; // allow another try
    throw error;
  });
  return loading;
}

/** Runs the check inside `element` and returns a one-time token. Most people see nothing. */
export async function humanToken(element: HTMLElement, siteKey: string, language: string): Promise<string> {
  const turnstile = await load();
  let id: string | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await new Promise<string>((resolve, reject) => {
      timer = setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS);
      id = turnstile.render(element, {
        sitekey: siteKey,
        action: 'ask',
        language: language === 'en' || language === 'hi' ? language : 'auto',
        appearance: 'interaction-only',
        callback: resolve,
        'error-callback': (code: string) => {
          reject(new Error(String(code)));
          return true; // handled here
        },
      });
    });
  } finally {
    clearTimeout(timer);
    if (id) turnstile.remove(id);
  }
}
