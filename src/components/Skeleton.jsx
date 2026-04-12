export default function Skeleton({ width = '100%', height = 16, radius = 'var(--radius-sm)', count = 1, style = {} }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="skeleton"
          style={{
            width,
            height,
            borderRadius: radius,
            ...style,
            ...(i > 0 ? { marginTop: 'var(--space-sm)' } : {})
          }}
        />
      ))}
    </>
  );
}

export function PostCardSkeleton() {
  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <Skeleton height={160} radius="var(--radius-sm)" />
      <div style={{ padding: 'var(--space-md)' }}>
        <Skeleton width={80} height={22} radius="var(--radius-full)" />
        <Skeleton height={20} style={{ marginTop: 'var(--space-sm)' }} />
        <Skeleton width="70%" height={16} style={{ marginTop: 'var(--space-xs)' }} />
        <div className="flex justify-between" style={{ marginTop: 'var(--space-md)' }}>
          <Skeleton width={100} height={14} />
          <Skeleton width={50} height={14} />
        </div>
      </div>
    </div>
  );
}
