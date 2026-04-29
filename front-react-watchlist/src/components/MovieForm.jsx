import { useState, useEffect, useRef } from 'react';
import api from '../api/client';

const STATUSES = [
  { value: 'WANT_TO_WATCH', label: 'À voir' },
  { value: 'WATCHING', label: 'En cours' },
  { value: 'WATCHED', label: 'Vu' },
];

export default function MovieForm({ initial = {}, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({
    title: initial.title ?? '',
    genre: initial.genre ?? '',
    status: initial.status ?? 'WANT_TO_WATCH',
    rating: initial.rating ?? '',
    notes: initial.notes ?? '',
    posterImage: initial.posterImage ?? '',
  });
  const [posters, setPosters] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    api.get('/watchlist/posters')
      .then(({ data }) => setPosters(data.posters || []))
      .catch(() => {});
  }, []);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const selectPoster = (filename) =>
    setForm((f) => ({ ...f, posterImage: f.posterImage === filename ? '' : filename }));

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { data } = await api.upload('/watchlist/poster/upload', file);
      setPosters((prev) => [...prev, data.filename]);
      setForm((f) => ({ ...f, posterImage: data.filename }));
    } catch {
      alert('Erreur lors de l\'upload');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      ...(form.genre ? { genre: form.genre } : {}),
      status: form.status,
      ...(form.rating !== '' ? { rating: Number(form.rating) } : {}),
      ...(form.notes ? { notes: form.notes } : {}),
      ...(form.posterImage ? { posterImage: form.posterImage } : {}),
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Titre *</label>
        <input
          required
          value={form.title}
          onChange={set('title')}
          className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          placeholder="Titre du film"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Genre</label>
        <input
          value={form.genre}
          onChange={set('genre')}
          className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          placeholder="Sci-Fi, Action, Drame…"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
        <select
          value={form.status}
          onChange={set('status')}
          className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Note (1–10)</label>
        <input
          type="number"
          min="1"
          max="10"
          value={form.rating}
          onChange={set('rating')}
          className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          placeholder="Optionnel"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
        <textarea
          value={form.notes}
          onChange={set('notes')}
          rows={2}
          className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
          placeholder="Optionnel"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Affiche</label>
        <div className="flex gap-2 flex-wrap">
          {posters.map((filename) => (
            <button
              key={filename}
              type="button"
              onClick={() => selectPoster(filename)}
              className={`relative rounded-lg overflow-hidden border-2 transition ${
                form.posterImage === filename
                  ? 'border-indigo-500'
                  : 'border-transparent'
              }`}
            >
              <img
                src={`${api.baseUrl}/movies/${encodeURIComponent(filename)}`}
                alt={filename}
                className="w-16 h-20 object-cover"
              />
              {form.posterImage === filename && (
                <div className="absolute inset-0 bg-indigo-500/20 flex items-center justify-center">
                  <span className="text-white text-lg">✓</span>
                </div>
              )}
            </button>
          ))}

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="w-16 h-20 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400 hover:border-indigo-400 hover:text-indigo-500 transition disabled:opacity-50"
          >
            <span className="text-xl leading-none">+</span>
            <span className="text-xs mt-1">{uploading ? '…' : 'Ajouter'}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleUpload}
          />
        </div>
        {form.posterImage && (
          <p className="text-xs text-gray-400 mt-1">
            Sélectionné : {form.posterImage}
          </p>
        )}
      </div>

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-indigo-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-indigo-700 transition disabled:opacity-60"
        >
          {loading ? 'Enregistrement…' : 'Enregistrer'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 border border-gray-300 text-gray-600 rounded-lg py-2 text-sm hover:bg-gray-50 transition"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
