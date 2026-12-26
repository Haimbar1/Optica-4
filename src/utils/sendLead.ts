// Sends the callback form's lead to our server (/api/crm/lead → the CRM), up to 3 times.
// ok only when the CRM itself confirmed it. Details our server refuses (400) aren't sent again.
const WAITS = [1500, 4000];
const TIMEOUT_MS = 30_000; // the CRM sends the welcome message before it answers — up to ~10s

export async function sendLead(payload: unknown): Promise<{ ok: boolean; error?: string }> {
  let error = '';
  for (let i = 0; i <= WAITS.length; i++) {
    if (i) await new Promise((r) => setTimeout(r, WAITS[i - 1]));
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch('/api/crm/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      const data: any = await res.json().catch(() => null);
      if (res.ok && data?.success) return { ok: true };
      error = data?.error || `HTTP ${data?.status || res.status}`;
      if (res.status === 400) break;
    } catch (e: any) {
      error = e?.message || String(e);
      if (ctrl.signal.aborted) break; // half a minute already — don't keep them waiting
    } finally {
      clearTimeout(timer);
    }
  }
  return { ok: false, error };
}
