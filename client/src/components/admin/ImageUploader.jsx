import { useRef, useState } from 'react';
import { api } from '../../utils/api.js';

// Shrinks big phone photos before upload (max 1600px) so it is fast and stays inside free limits
function shrink(file, max = 1600) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob((b) => resolve(b || file), 'image/jpeg', 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

async function uploadOne(file) {
  const sig = await api('/admin/upload-signature', { method: 'POST', admin: true });
  const body = new FormData();
  body.append('file', await shrink(file));
  body.append('api_key', sig.apiKey);
  body.append('timestamp', sig.timestamp);
  body.append('folder', sig.folder);
  body.append('signature', sig.signature);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, { method: 'POST', body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || 'Upload failed');
  return data.secure_url;
}

export default function ImageUploader({ images, onChange, onAuthError }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [link, setLink] = useState('');

  const pick = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    setMsg('');
    const added = [];
    try {
      for (const f of files) {
        if (!f.type.startsWith('image/')) continue;
        added.push(await uploadOne(f));
      }
    } catch (err) {
      if (!(onAuthError && onAuthError(err))) setMsg(err.message);
    }
    if (added.length) onChange([...images, ...added]);
    setBusy(false);
  };

  const remove = (i) => onChange(images.filter((_, k) => k !== i));
  const makeMain = (i) => onChange([images[i], ...images.filter((_, k) => k !== i)]);
  const addLink = () => {
    const v = link.trim();
    if (!v) return;
    onChange([...images, v]);
    setLink('');
  };

  return (
    <div>
      <span className="label">Photos</span>
      {images.length > 0 && (
        <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((src, i) => (
            <div key={src + i} className="overflow-hidden rounded-lg border border-maroon/15 bg-white">
              <div className="relative">
                <img src={src} alt="" className="aspect-square w-full object-cover" />
                {i === 0 && <span className="absolute left-1 top-1 rounded bg-maroon px-2 py-0.5 text-[10px] font-semibold text-white">Main</span>}
              </div>
              <div className="flex justify-between p-1.5 text-xs">
                {i !== 0 ? <button type="button" className="font-semibold text-saffron-dark underline" onClick={() => makeMain(i)}>Make main</button> : <span />}
                <button type="button" className="font-semibold text-red-700 underline" onClick={() => remove(i)}>Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}
      <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={pick} />
      <button type="button" className="btn-outline" disabled={busy} onClick={() => input.current?.click()}>
        {busy ? 'Uploading...' : 'Upload photos'}
      </button>
      {msg && <p className="mt-2 text-sm text-red-700">{msg}</p>}
      <div className="mt-3 flex gap-2">
        <input className="input" placeholder="Or paste an image link" value={link} onChange={(e) => setLink(e.target.value)} />
        <button type="button" className="btn-outline" onClick={addLink}>Add</button>
      </div>
      <p className="mt-1 text-xs text-ink/55">First photo is shown on the shop. Save the product after adding photos.</p>
    </div>
  );
}
