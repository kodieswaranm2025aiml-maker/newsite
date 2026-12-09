import { ImagePlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { imageUrl } from '../../api/client.js';
import { Spinner } from '../../components/Loader.jsx';
import { CATEGORIES } from '../../utils/constants.js';

const EMPTY = {
  title: '', description: '', category: 'Snacks', price: '', protein: '', calories: '', prepTime: 10,
  rating: 4.2, isVeg: true, isHealthy: false, featured: false, availability: true, imageUrl: '',
};

export default function FoodForm({ initial, onSubmit, saving }) {
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm(initial ? { ...EMPTY, ...initial, imageUrl: '' } : EMPTY);
    setPreview(initial?.image ? imageUrl(initial.image) : '');
    setFile(null);
  }, [initial]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) return setErrors({ ...errors, image: 'Image must be 2 MB or smaller' });
    setErrors({ ...errors, image: undefined });
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const submit = (e) => {
    e.preventDefault();
    const v = {};
    if (form.title.trim().length < 2) v.title = 'Enter a title';
    if (form.price === '' || Number(form.price) < 0) v.price = 'Enter a valid price';
    setErrors(v);
    if (Object.keys(v).length) return;

    const fd = new FormData();
    Object.entries(form).forEach(([k, val]) => {
      if (['_id', 'image', 'createdAt', 'updatedAt', 'orderCount', '__v'].includes(k)) return;
      if (val !== '' && val !== null && val !== undefined) fd.append(k, val);
    });
    if (file) fd.append('image', file);
    onSubmit(fd);
  };

  const num = (k, label, props) => (
    <div>
      <label className="label" htmlFor={`f-${k}`}>{label}</label>
      <input id={`f-${k}`} type="number" className={`input ${errors[k] ? 'input-error' : ''}`} value={form[k]} onChange={set(k)} {...props} />
      {errors[k] && <p className="field-error">{errors[k]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex items-center gap-4">
        <label className="flex h-24 w-24 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-ink-200 bg-ink-50 hover:border-brand-400">
          {preview ? <img src={preview} alt="Preview" className="h-full w-full object-cover" /> : <ImagePlus className="h-6 w-6 text-ink-400" />}
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" onChange={pickFile} />
        </label>
        <div className="flex-1 text-sm">
          <p className="font-semibold">Food image</p>
          <p className="text-xs text-ink-500">Click the box to upload (JPG, PNG, WEBP, max 2 MB), or paste a URL:</p>
          <input className="input mt-2" placeholder="https://..." value={form.imageUrl} onChange={set('imageUrl')} />
          {errors.image && <p className="field-error">{errors.image}</p>}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="f-title">Title</label>
        <input id="f-title" className={`input ${errors.title ? 'input-error' : ''}`} value={form.title} onChange={set('title')} />
        {errors.title && <p className="field-error">{errors.title}</p>}
      </div>
      <div>
        <label className="label" htmlFor="f-desc">Description</label>
        <textarea id="f-desc" rows={2} className="input" maxLength={500} value={form.description} onChange={set('description')} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="f-cat">Category</label>
          <select id="f-cat" className="input" value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        {num('price', 'Price (₹)', { min: 0, step: 1 })}
        {num('protein', 'Protein (g)', { min: 0 })}
        {num('calories', 'Calories (kcal)', { min: 0 })}
        {num('prepTime', 'Prep time (min)', { min: 0 })}
        {num('rating', 'Rating (0–5)', { min: 0, max: 5, step: 0.1 })}
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        {[
          ['isVeg', 'Vegetarian'],
          ['isHealthy', 'Healthy'],
          ['featured', 'Featured on home'],
          ['availability', 'Available now'],
        ].map(([k, label]) => (
          <label key={k} className="flex cursor-pointer items-center gap-2 rounded-xl border border-ink-100 px-3 py-2.5">
            <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={!!form[k]} onChange={set(k)} /> {label}
          </label>
        ))}
      </div>
      <button className="btn-primary w-full py-3" disabled={saving}>
        {saving && <Spinner className="h-4 w-4" />} {initial ? 'Save changes' : 'Add food item'}
      </button>
    </form>
  );
}
