import { CATEGORY_CONFIG } from '../../data/categoryColors';

export default function CategoryBadge({ category, size = 'sm' }) {
  const config = CATEGORY_CONFIG[category];
  if (!config) return null;

  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-2.5 py-1';

  return (
    <span
      className={`${sizeClasses} rounded-md font-medium inline-block`}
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
