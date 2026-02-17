import { STATUS_CONFIG } from '../../data/categoryColors';

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status];
  if (!config) return null;

  return (
    <span
      className="text-xs px-2 py-0.5 rounded-md font-medium"
      style={{
        backgroundColor: `${config.color}15`,
        color: config.color,
        border: `1px solid ${config.color}25`,
      }}
    >
      {config.label}
    </span>
  );
}
