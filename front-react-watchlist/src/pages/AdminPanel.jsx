import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function AdminPanel() {
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/watchlist/admin/all')
      .then(({ data }) => setMovies(data))
      .catch(() => setError('Accès refusé ou erreur serveur'));
  }, []);

  const grouped = movies.reduce((acc, m) => {
    const key = m.user?.username ?? 'Inconnu';
    if (!acc[key]) acc[key] = [];
    acc[key].push(m);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-indigo-600">Panel Admin — Toutes les watchlists</h1>
        <button
          onClick={() => navigate('/dashboard')}
          className="text-sm border border-gray-300 text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition"
        >
          ← Retour
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {error && (
          <div className="bg-red-50 text-red-700 text-sm px-4 py-2 rounded-lg mb-4">{error}</div>
        )}

        {Object.entries(grouped).map(([username, userMovies]) => (
          <div key={username} className="mb-6">
            <h2 className="font-semibold text-gray-700 mb-2">
              {username}
              <span className="ml-2 text-xs text-gray-400 font-normal">{userMovies.length} film(s)</span>
            </h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {userMovies.map((m) => (
                <div key={m.id} className="bg-white rounded-xl shadow p-3 flex justify-between items-center">
                  <div>
                    <p className="font-medium text-gray-800 text-sm">{m.title}</p>
                    {m.genre && <p className="text-xs text-gray-400">{m.genre}</p>}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StatusBadge status={m.status} />
                    {m.rating != null && (
                      <span className="text-xs text-gray-500">{m.rating}/10</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {movies.length === 0 && !error && (
          <p className="text-center text-gray-400 py-12">Aucun film enregistré.</p>
        )}
      </main>
    </div>
  );
}
