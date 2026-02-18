import { CATEGORY_CONFIG } from '../../data/categoryColors';

export default function CategoryBadge({ category, size = 'sm' }) {
  const config = CATEGORY_CONFIG[category];
  if (!config) return null;

  const sizeClasses = size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-[13px] px-3 py-1';

  return (
    <span
      className={`${sizeClasses} rounded-full font-semibold inline-block leading-tight`}
      style={{
        backgroundColor: `${config.color}1A`,
        color: config.color,
      }}
    >
      {config.label}
    </span>
  );
}
