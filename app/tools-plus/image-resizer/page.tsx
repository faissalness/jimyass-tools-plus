'use client';

import { useState } from 'react';
import imageCompression from 'browser-image-compression';

export default function ImageResizer() {
  const [file, setFile] = useState<File | null>(null);
  const [width, setWidth] = useState(800);
  const [result, setResult] = useState('');
  const [status, setStatus] = useState('');

  const resize = async () => {
    if (!file) return;
    setStatus('Processing...');
    try {
      const options = {
        maxWidthOrHeight: width,
        useWebWorker: true,
        fileType: 'image/jpeg' as const,
      };
      const compressed = await imageCompression(file, options);
      const url = URL.createObjectURL(compressed);
      setResult(url);
      setStatus(`Done. Original: ${(file.size / 1024).toFixed(1)} KB → ${(compressed.size / 1024).toFixed(1)} KB`);
    } catch (e) {
      setStatus('Error processing image');
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-2">Image Resizer & Converter <span className="text-[#00FF00] text-sm">Tools+</span></h1>
      <p className="text-zinc-400 mb-6">Resize by pixels or compress. 100% client-side.</p>

      <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="mb-4" />
      <div className="mb-4">
        <label className="text-sm text-zinc-400">Max width/height (px)</label>
        <input type="number" value={width} onChange={(e) => setWidth(Number(e.target.value))} className="w-full bg-zinc-900 border border-zinc-700 rounded p-2 mt-1" />
      </div>

      <button onClick={resize} disabled={!file} className="bg-[#00FF00] text-black hover:bg-[#00CC00] w-full py-3 rounded font-semibold disabled:opacity-50">
        Resize & Convert
      </button>

      {result && (
        <div className="mt-6 text-center">
          <img src={result} alt="Result" className="max-w-full border border-zinc-700 rounded" />
          <a href={result} download="resized.jpg" className="inline-block mt-2 text-[#00FF00]">Download</a>
        </div>
      )}
      {status && <p className="mt-4 text-sm text-zinc-400">{status}</p>}
    </div>
  );
}