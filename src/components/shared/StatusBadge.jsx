import { STATUS_CONFIG } from '../../data/categoryColors';

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status];
  if (!config) return null;

  return (
    <span
      className="text-[10px] leading-none px-2 py-0.5 rounded-full font-semibold inline-flex items-center gap-1"
      style={{
        backgroundColor: `${config.color}1F`,
        color: config.color,
        border: `1px solid ${config.color}33`,
      }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: config.color }} />
      {config.label}
    </span>
  );
}
