'use client';

import { useState } from 'react';

export default function PricingPage() {
  const [loading, setLoading] = useState(false);

  const startCheckout = async (priceId: string, mode = 'subscription') => {
    setLoading(true);
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId, mode }),
      });
      const { url } = await res.json();
      if (url) window.location.href = url;
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">
          Tools<span className="text-[#00FF00]">+</span>
        </h1>
        <p className="text-zinc-400 mb-12">Premium versions of your favorite FJ tools. Higher limits, better quality, advanced features.</p>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="border border-zinc-800 rounded-xl p-8">
            <h2 className="text-2xl font-semibold mb-4">Free</h2>
            <p className="text-3xl font-bold mb-6">0 kr<span className="text-lg font-normal text-zinc-400">/mo</span></p>
            <ul className="space-y-2 text-zinc-300 mb-8">
              <li>✓ 5 tool uses / day</li>
              <li>✓ Basic versions</li>
              <li>✓ Files stay on your device</li>
            </ul>
            <button className="w-full border border-zinc-700 py-3 rounded" disabled>Current plan</button>
          </div>

          <div className="border-2 border-[#00FF00] rounded-xl p-8 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#00FF00] text-black text-xs font-bold px-3 py-1 rounded-full">
              RECOMMENDED
            </div>
            <h2 className="text-2xl font-semibold mb-4">Tools+ Pro</h2>
            <p className="text-3xl font-bold mb-1">49 kr<span className="text-lg font-normal text-zinc-400">/mo</span></p>
            <p className="text-zinc-400 text-sm mb-6">or 399 kr/year (save 32%)</p>
            <ul className="space-y-2 text-zinc-300 mb-8">
              <li>✓ 100+ uses / day</li>
              <li>✓ Advanced features & higher quality</li>
              <li>✓ Batch processing</li>
              <li>✓ Priority support</li>
              <li>✓ 100 AI credits / month</li>
            </ul>
            <button
              className="w-full bg-[#00FF00] text-black hover:bg-[#00CC00] py-3 rounded font-semibold"
              onClick={() => startCheckout('price_monthly_placeholder')}
              disabled={loading}
            >
              {loading ? 'Loading...' : 'Upgrade to Pro'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}