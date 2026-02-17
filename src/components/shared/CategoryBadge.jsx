import { CATEGORY_CONFIG } from '../../data/categoryColors';

export default function CategoryBadge({ category, size = 'sm' }) {
  const config = CATEGORY_CONFIG[category];
  if (!config) return null;

  const sizeClasses = size === 'sm' ? 'text-[11px] px-2 py-0.5' : 'text-[13px] px-3 py-1';

  return (
    <span
      className={`${sizeClasses} rounded-full font-semibold inline-block leading-tight`}
      style={{
        backgroundColor: `${config.color}12`,
        color: config.color,
        border: `1px solid ${config.color}20`,
      }}
    >
      {config.label}
    </span>
  );
}
