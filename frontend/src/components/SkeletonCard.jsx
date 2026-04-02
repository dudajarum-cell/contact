const SkeletonItem = () => (
  <div className="card p-4 flex items-center gap-3">
    <div className="skeleton w-11 h-11 rounded-full flex-shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="skeleton h-4 w-32 rounded" />
      <div className="skeleton h-3 w-24 rounded" />
    </div>
    <div className="flex gap-1">
      <div className="skeleton w-8 h-8 rounded-lg" />
      <div className="skeleton w-8 h-8 rounded-lg" />
    </div>
  </div>
);

export default function SkeletonCard({ count = 6 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonItem key={i} />
      ))}
    </div>
  );
}
