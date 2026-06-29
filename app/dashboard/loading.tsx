// app/dashboard/loading.tsx
// Sprint 4: App Router automatic Suspense boundary for /dashboard.
// Shows instantly while the page's data fetches, eliminating layout shift.
import { SkeletonCard, SkeletonStyles } from '@/app/components/Skeleton'

export default function DashboardLoading() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-base)',
        padding: '40px 24px',
      }}
    >
      <SkeletonStyles />
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div
          style={{
            height: 32,
            width: 220,
            borderRadius: 8,
            background: 'var(--bg-elevated)',
            marginBottom: 28,
          }}
        />
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: 16,
          }}
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
