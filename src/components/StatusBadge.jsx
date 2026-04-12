export default function StatusBadge({ type, status }) {
  const getClass = () => {
    if (status === 'resolved') return 'badge badge-resolved';
    if (status === 'matched') return 'badge badge-matched';
    if (type === 'lost') return 'badge badge-lost';
    if (type === 'found') return 'badge badge-found';
    return 'badge badge-active';
  };

  const getLabel = () => {
    if (status === 'resolved') return 'Resolved';
    if (status === 'matched') return 'Matched';
    if (type === 'lost') return 'Lost';
    if (type === 'found') return 'Found';
    return status || type;
  };

  const getIcon = () => {
    if (status === 'resolved') return 'check_circle';
    if (status === 'matched') return 'auto_awesome';
    if (type === 'lost') return 'search';
    if (type === 'found') return 'visibility';
    return 'circle';
  };

  return (
    <span className={getClass()} id={`badge-${type}-${status}`}>
      <span className="material-symbols-rounded" style={{ fontSize: '14px' }}>{getIcon()}</span>
      {getLabel()}
    </span>
  );
}
