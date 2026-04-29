const STATUS_CONFIG = {
  WATCHED: { label: 'Vu', color: 'bg-green-100 text-green-800' },
  WATCHING: { label: 'En cours', color: 'bg-yellow-100 text-yellow-800' },
  WANT_TO_WATCH: { label: 'À voir', color: 'bg-blue-100 text-blue-800' },
};

export default function StatusBadge({ status }) {
  const { label, color } = STATUS_CONFIG[status] ?? STATUS_CONFIG.WANT_TO_WATCH;
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${color}`}>
      {label}
    </span>
  );
}
