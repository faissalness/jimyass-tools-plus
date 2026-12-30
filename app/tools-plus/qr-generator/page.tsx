'use client';

import { useState } from 'react';
import QRCode from 'qrcode';

export default function QRGenerator() {
  const [text, setText] = useState('https://jimyass.com');
  const [dataUrl, setDataUrl] = useState('');
  const [status, setStatus] = useState('');

  const generate = async () => {
    try {
      const url = await QRCode.toDataURL(text, { width: 400, margin: 2 });
      setDataUrl(url);
      setStatus('QR generated. Download below.');
    } catch (e) {
      setStatus('Error generating QR');
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-2">QR Code Generator <span className="text-[#00FF00] text-sm">Tools+</span></h1>
      <p className="text-zinc-400 mb-6">Create custom QR codes. Files stay in your browser.</p>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full bg-zinc-900 border border-zinc-700 rounded p-3 mb-4 text-white"
        rows={3}
        placeholder="URL, text, UPI, WhatsApp..."
      />

      <button onClick={generate} className="bg-[#00FF00] text-black hover:bg-[#00CC00] w-full mb-6 py-3 rounded font-semibold">
        Generate QR
      </button>

      {dataUrl && (
        <div className="text-center">
          <img src={dataUrl} alt="QR" className="mx-auto border border-zinc-700 rounded" />
          <a href={dataUrl} download="qr-tools-plus.png" className="inline-block mt-4 text-[#00FF00]">
            Download PNG
          </a>
        </div>
      )}
      {status && <p className="mt-4 text-sm text-zinc-400">{status}</p>}
    </div>
  );
}