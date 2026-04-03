const statusStyles = {
  pending: 'bg-amber-100 text-amber-800',
  appraised: 'bg-blue-100 text-blue-800',
  accepted: 'bg-green-100 text-green-800',
  collected: 'bg-purple-100 text-purple-800',
  listed: 'bg-teal-100 text-teal-800',
  sold: 'bg-gray-100 text-gray-600',
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusStyles[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
}
