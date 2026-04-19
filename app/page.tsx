'use client';
import { useState } from 'react';

export default function UpsellScriptPage() {
  const [context, setContext] = useState('');
  const [history, setHistory] = useState<{ q: string; a: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generate = async () => {
    if (!context.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setHistory(prev => [{ q: context, a: data.result }, ...prev]);
      setContext('');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-fuchsia-400 mb-2">💎 AI Upsell & Cross-Sell Script Generator</h1>
          <p className="text-gray-400">Generate conversion-focused upsell and cross-sell scripts for any customer scenario.</p>
        </div>

        <div className="rounded-xl border border-fuchsia-500/30 p-6 mb-6 bg-fuchsia-500/10">
          <label className="block text-sm text-gray-300 mb-2 font-medium">
            Customer & Product Context (be specific for best results)
          </label>
          <textarea
            className="w-full bg-gray-900/60 border border-gray-700 rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none focus:border-fuchsia-500 transition-colors"
            rows={10}
            placeholder={"Customer: Sarah M., small business owner, using our Basic plan ($29/mo)\nScenario: Sarah called to renew her annual subscription\nCurrent product: Basic Plan — 1 user, 5 projects\nUpsell opportunity: Pro Plan ($79/mo — unlimited users, 50 projects, analytics)\nCross-sell opportunity: Add-on — Priority Support ($15/mo)\nCustomer pain point mentioned: 'We keep hitting our project limit and my team is growing'\nObjection to anticipate: 'It's too expensive for a small team right now'"}
            value={context}
            onChange={e => setContext(e.target.value)}
            disabled={loading}
          />
          <button
            onClick={generate}
            disabled={loading || !context.trim()}
            className="mt-4 px-6 py-3 rounded-lg font-semibold text-white bg-fuchsia-600 hover:bg-fuchsia-500 transition-colors disabled:opacity-50"
          >
            {loading ? '⏳ Generating Scripts...' : '💎 Generate Upsell & Cross-Sell Scripts'}
          </button>
          {error && <p className="mt-3 text-red-400 text-sm">{error}</p>}
        </div>

        {history.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-300">Script History</h2>
            {history.map((item, i) => (
              <div key={i} className="rounded-xl border border-gray-700 bg-gray-900/50 p-5">
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Input</p>
                <pre className="text-gray-300 text-sm mb-4 whitespace-pre-wrap font-mono">{item.q}</pre>
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Generated Scripts</p>
                <div className="text-gray-100 text-sm whitespace-pre-wrap">{item.a}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
