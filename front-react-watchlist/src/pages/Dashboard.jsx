import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import MovieCard from '../components/MovieCard';
import MovieForm from '../components/MovieForm';
import { useAuth } from '../context/AuthContext';

const FILTER_OPTIONS = [
  { value: 'ALL', label: 'Tous' },
  { value: 'WANT_TO_WATCH', label: 'À voir' },
  { value: 'WATCHING', label: 'En cours' },
  { value: 'WATCHED', label: 'Vus' },
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [movies, setMovies] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchMovies = async () => {
    try {
      const { data } = await api.get('/watchlist');
      setMovies(data);
    } catch {
      setError('Impossible de charger la watchlist');
    }
  };

  useEffect(() => { fetchMovies(); }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  const handleCreate = async (payload) => {
    setLoading(true);
    try {
      await api.post('/watchlist', payload);
      await fetchMovies();
      setShowForm(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (payload) => {
    setLoading(true);
    try {
      await api.patch(`/watchlist/${editTarget.id}`, payload);
      await fetchMovies();
      setEditTarget(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce film ?')) return;
    try {
      await api.delete(`/watchlist/${id}`);
      setMovies((prev) => prev.filter((m) => m.id !== id));
    } catch (e) {
      setError(e.message);
    }
  };

  const filtered = filter === 'ALL' ? movies : movies.filter((m) => m.status === filter);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-indigo-600">Ma Watchlist</h1>
          <p className="text-xs text-gray-500">{user?.username} · {user?.role}</p>
        </div>
        <div className="flex gap-2">
          {user?.role === 'ADMIN' && (
            <button
              onClick={() => navigate('/admin')}
              className="text-sm border border-indigo-400 text-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition"
            >
              Panel Admin
            </button>
          )}
          <button
            onClick={handleLogout}
            className="text-sm bg-red-500 text-white px-3 py-1.5 rounded-lg hover:bg-red-600 transition"
          >
            Déconnexion
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        {error && (
          <div className="mb-4 bg-red-50 text-red-700 text-sm px-4 py-2 rounded-lg">
            {error}
          </div>
        )}

        <div className="flex justify-between items-center mb-4">
          <div className="flex gap-1">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFilter(opt.value)}
                className={`text-xs px-3 py-1.5 rounded-full border transition ${
                  filter === opt.value
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'text-gray-600 border-gray-300 hover:bg-gray-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => { setShowForm(true); setEditTarget(null); }}
            className="text-sm bg-indigo-600 text-white px-4 py-1.5 rounded-lg hover:bg-indigo-700 transition"
          >
            + Ajouter
          </button>
        </div>

        {(showForm && !editTarget) && (
          <div className="bg-white rounded-xl shadow p-5 mb-4">
            <h2 className="font-semibold mb-3">Nouveau film</h2>
            <MovieForm
              onSubmit={handleCreate}
              onCancel={() => setShowForm(false)}
              loading={loading}
            />
          </div>
        )}

        {editTarget && (
          <div className="bg-white rounded-xl shadow p-5 mb-4">
            <h2 className="font-semibold mb-3">Modifier — {editTarget.title}</h2>
            <MovieForm
              initial={editTarget}
              onSubmit={handleUpdate}
              onCancel={() => setEditTarget(null)}
              loading={loading}
            />
          </div>
        )}

        {filtered.length === 0 ? (
          <p className="text-center text-gray-400 py-12">Aucun film ici.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {filtered.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onEdit={(m) => { setEditTarget(m); setShowForm(false); }}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
