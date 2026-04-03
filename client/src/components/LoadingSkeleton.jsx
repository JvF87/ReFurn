export function CardSkeleton() {
  return (
    <div className="card overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-cream-dark" />
      <div className="p-4 space-y-3">
        <div className="h-5 bg-cream-dark rounded w-3/4" />
        <div className="h-4 bg-cream-dark rounded w-1/2" />
        <div className="h-6 bg-cream-dark rounded w-1/3" />
      </div>
    </div>
  );
}

export function ListingGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => <CardSkeleton key={i} />)}
    </div>
  );
}
