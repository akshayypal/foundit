import { CATEGORY_ICONS, CATEGORY_LABELS } from '../utils/helpers';

export default function FilterChips({ activeFilter, onFilterChange, activeType, onTypeChange }) {
  const categories = ['all', ...Object.keys(CATEGORY_LABELS)];
  const types = [
    { value: 'all', label: 'All', icon: 'apps' },
    { value: 'lost', label: 'Lost', icon: 'search' },
    { value: 'found', label: 'Found', icon: 'visibility' }
  ];

  return (
    <div className="filter-chips-wrapper">
      {/* Type filter */}
      <div className="flex gap-sm" style={{ marginBottom: 'var(--space-sm)', overflowX: 'auto', paddingBottom: '4px' }}>
        {types.map(t => (
          <button
            key={t.value}
            className={`chip ${activeType === t.value ? 'chip-active' : ''}`}
            onClick={() => onTypeChange(t.value)}
            id={`filter-type-${t.value}`}
          >
            <span className="material-symbols-rounded icon-sm">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* Category filter */}
      <div className="flex gap-sm" style={{ overflowX: 'auto', paddingBottom: '4px' }}>
        {categories.map(cat => (
          <button
            key={cat}
            className={`chip ${activeFilter === cat ? 'chip-active' : ''}`}
            onClick={() => onFilterChange(cat)}
            id={`filter-cat-${cat}`}
          >
            {cat !== 'all' && (
              <span className="material-symbols-rounded icon-sm">{CATEGORY_ICONS[cat]}</span>
            )}
            {cat === 'all' ? 'All' : CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>
    </div>
  );
}
