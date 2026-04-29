import api from '../api/client';
import StatusBadge from './StatusBadge';

export default function MovieCard({ movie, onEdit, onDelete }) {
  return (
    <div className="bg-white rounded-xl shadow overflow-hidden flex flex-col">
      {movie.posterImage ? (
        <img
          src={`${api.baseUrl}/movies/${encodeURIComponent(movie.posterImage)}`}
          alt={movie.title}
          className="w-full h-48 object-cover"
        />
      ) : (
        <div className="w-full h-48 bg-gray-100 flex items-center justify-center text-gray-400 text-sm">
          Pas d'affiche
        </div>
      )}

      <div className="p-4 flex flex-col gap-2">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-semibold text-gray-900">{movie.title}</h3>
            {movie.genre && <p className="text-sm text-gray-500">{movie.genre}</p>}
          </div>
          <StatusBadge status={movie.status} />
        </div>

        {movie.rating != null && (
          <p className="text-sm text-gray-600">
            Note : <span className="font-medium">{movie.rating}/10</span>
          </p>
        )}

        {movie.notes && (
          <p className="text-sm text-gray-500 italic">{movie.notes}</p>
        )}

        <div className="flex gap-2 mt-1">
          <button
            onClick={() => onEdit(movie)}
            className="flex-1 text-sm border border-indigo-500 text-indigo-600 rounded-lg py-1 hover:bg-indigo-50 transition"
          >
            Modifier
          </button>
          <button
            onClick={() => onDelete(movie.id)}
            className="flex-1 text-sm border border-red-400 text-red-500 rounded-lg py-1 hover:bg-red-50 transition"
          >
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}
