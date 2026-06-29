// app/components/Skeleton.tsx
// Sprint 4: skeleton loading primitives (ForThePeople pattern).
// Reserve exact dimensions so loaded content does not cause layout shift (CLS).
'use client'

export function SkeletonBox({
  width = '100%',
  height = 20,
  radius = 8,
  style = {},
}: {
  width?: number | string
  height?: number | string
  radius?: number
  style?: React.CSSProperties
}) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: radius,
        background:
          'linear-gradient(90deg, var(--bg-elevated) 25%, var(--bg-hover) 50%, var(--bg-elevated) 75%)',
        backgroundSize: '200% 100%',
        animation: 'learnos-shimmer 1.4s ease-in-out infinite',
        ...style,
      }}
    />
  )
}

export function SkeletonCard() {
  return (
    <div
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: 14,
        padding: 24,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <SkeletonBox width="40%" height={18} />
      <SkeletonBox width="100%" height={12} />
      <SkeletonBox width="85%" height={12} />
      <SkeletonBox width="60%" height={12} />
    </div>
  )
}

export function SkeletonList({ rows = 4 }: { rows?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 16px',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: 10,
          }}
        >
          <SkeletonBox width={8} height={8} radius={99} />
          <SkeletonBox width="50%" height={14} />
          <div style={{ flex: 1 }} />
          <SkeletonBox width={60} height={10} />
        </div>
      ))}
    </div>
  )
}

// Inject the shimmer keyframes once
export function SkeletonStyles() {
  return (
    <style>{`
      @keyframes learnos-shimmer {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `}</style>
  )
}
