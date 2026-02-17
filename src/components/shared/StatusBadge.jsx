import { STATUS_CONFIG } from '../../data/categoryColors';

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status];
  if (!config) return null;

  return (
    <span
      className="text-[11px] leading-none px-2.5 py-1 rounded-full font-semibold inline-flex items-center gap-1.5"
      style={{
        backgroundColor: `${config.color}12`,
        color: config.color,
        border: `1px solid ${config.color}20`,
      }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: config.color }} />
      {config.label}
    </span>
  );
}
