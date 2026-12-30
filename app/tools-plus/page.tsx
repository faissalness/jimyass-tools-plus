import Link from 'next/link';
import { ToolsGrid } from '@/components/ToolsPlusNav';

export default function ToolsPlusHome() {
  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-12">
          <h1 className="text-5xl font-bold mb-4">
            Tools<span className="text-[#00FF00]">+</span>
          </h1>
          <p className="text-xl text-zinc-400 max-w-2xl">
            Premium versions of the tools you use every day. Higher limits, better quality, advanced features — and files still stay on your device.
          </p>
          <div className="mt-6 flex gap-4">
            <Link href="/tools-plus/pricing" className="bg-[#00FF00] text-black px-6 py-3 rounded font-semibold hover:bg-[#00CC00]">
              Upgrade to Pro
            </Link>
          </div>
        </div>

        <h2 className="text-2xl font-semibold mb-6">All Premium Tools</h2>
        <ToolsGrid />
      </div>
    </div>
  );
}