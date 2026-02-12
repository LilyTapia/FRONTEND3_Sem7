type TravelListSkeletonProps = {
  rows?: number
}

export default function TravelListSkeleton({ rows = 4 }: TravelListSkeletonProps) {
  return (
    <div className="skeleton-table" aria-hidden="true">
      <div className="skeleton-row head">
        <span className="skeleton-line short" />
        <span className="skeleton-line" />
        <span className="skeleton-line" />
        <span className="skeleton-line" />
        <span className="skeleton-line short" />
        <span className="skeleton-line short" />
      </div>
      {Array.from({ length: rows }).map((_, index) => (
        <div className="skeleton-row" key={`skeleton-row-${index + 1}`}>
          <span className="skeleton-line short" />
          <span className="skeleton-line" />
          <span className="skeleton-line" />
          <span className="skeleton-line" />
          <span className="skeleton-line short" />
          <span className="skeleton-line short" />
        </div>
      ))}
    </div>
  )
}
