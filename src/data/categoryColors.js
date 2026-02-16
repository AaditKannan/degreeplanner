export const CATEGORY_CONFIG = {
  'meche-lower-math': { label: 'Math', color: '#60a5fa', group: 'MechE Lower Div' },
  'meche-lower-physics': { label: 'Physics', color: '#60a5fa', group: 'MechE Lower Div' },
  'meche-lower-chem': { label: 'Chemistry', color: '#60a5fa', group: 'MechE Lower Div' },
  'meche-lower-eng': { label: 'Engineering', color: '#60a5fa', group: 'MechE Lower Div' },
  'meche-upper-core': { label: 'ME Upper Core', color: '#3b82f6', group: 'MechE Upper Div' },
  'meche-tech-elective': { label: 'Tech Elective', color: '#3b82f6', group: 'Technical Electives' },
  'meche-tech-design': { label: 'Tech Design', color: '#8b5cf6', group: 'Technical Electives' },
  'meche-tech-quant': { label: 'Quant Science', color: '#8b5cf6', group: 'Technical Electives' },
  'meche-tech-me-upper': { label: 'Upper ME', color: '#3b82f6', group: 'Technical Electives' },
  'eecs-lower': { label: 'EECS Lower', color: '#fbbf24', group: 'EECS Minor' },
  'eecs-upper': { label: 'EECS Upper', color: '#f59e0b', group: 'EECS Minor' },
  'hss-upper-div': { label: 'H&SS Upper', color: '#34d399', group: 'H&SS' },
  'hss-additional': { label: 'H&SS Additional', color: '#34d399', group: 'H&SS' },
  'american-cultures': { label: 'American Cultures', color: '#34d399', group: 'University' },
  'reading-comp': { label: 'R&C', color: '#34d399', group: 'H&SS' },
  'other': { label: 'Other', color: '#64748b', group: 'Other' },
};

export const STATUS_CONFIG = {
  completed: { label: 'Completed', color: '#34d399', icon: 'check-circle' },
  'in-progress': { label: 'In Progress', color: '#60a5fa', icon: 'loader' },
  planned: { label: 'Planned', color: '#a78bfa', icon: 'calendar' },
  wishlist: { label: 'Wishlist', color: '#64748b', icon: 'star' },
};

export function getCategoryColor(categories) {
  if (!categories || categories.length === 0) return '#64748b';
  const cat = categories[0];
  return CATEGORY_CONFIG[cat]?.color || '#64748b';
}

export function getCategoryLabel(category) {
  return CATEGORY_CONFIG[category]?.label || category;
}
