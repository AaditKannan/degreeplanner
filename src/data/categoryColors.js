export const CATEGORY_CONFIG = {
  'meche-lower-math': { label: 'Math', color: '#e67e22', group: 'MechE Lower Div' },
  'meche-lower-physics': { label: 'Physics', color: '#e67e22', group: 'MechE Lower Div' },
  'meche-lower-chem': { label: 'Chemistry', color: '#e67e22', group: 'MechE Lower Div' },
  'meche-lower-eng': { label: 'Engineering', color: '#e67e22', group: 'MechE Lower Div' },
  'meche-upper-core': { label: 'ME Upper Core', color: '#d35400', group: 'MechE Upper Div' },
  'meche-tech-elective': { label: 'Tech Elective', color: '#9b59b6', group: 'Technical Electives' },
  'meche-tech-design': { label: 'Tech Design', color: '#9b59b6', group: 'Technical Electives' },
  'meche-tech-quant': { label: 'Quant Science', color: '#9b59b6', group: 'Technical Electives' },
  'meche-tech-me-upper': { label: 'Upper ME', color: '#d35400', group: 'Technical Electives' },
  'eecs-lower': { label: 'EECS Lower', color: '#2ecc71', group: 'EECS Minor' },
  'eecs-upper': { label: 'EECS Upper', color: '#27ae60', group: 'EECS Minor' },
  'hss-upper-div': { label: 'H&SS Upper', color: '#3498db', group: 'H&SS' },
  'hss-additional': { label: 'H&SS Additional', color: '#3498db', group: 'H&SS' },
  'american-cultures': { label: 'American Cultures', color: '#1abc9c', group: 'University' },
  'reading-comp': { label: 'R&C', color: '#1abc9c', group: 'H&SS' },
  'other': { label: 'Other', color: '#777', group: 'Other' },
};

export const STATUS_CONFIG = {
  completed: { label: 'Completed', color: '#2ecc71', icon: 'check-circle' },
  'in-progress': { label: 'In Progress', color: '#e67e22', icon: 'loader' },
  planned: { label: 'Planned', color: '#9b59b6', icon: 'calendar' },
  wishlist: { label: 'Wishlist', color: '#777', icon: 'star' },
};

export function getCategoryColor(categories) {
  if (!categories || categories.length === 0) return '#777';
  const cat = categories[0];
  return CATEGORY_CONFIG[cat]?.color || '#777';
}

export function getCategoryLabel(category) {
  return CATEGORY_CONFIG[category]?.label || category;
}
