export default function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse overflow-hidden rounded-3xl bg-lila-claro">
          <div className="aspect-square bg-lila-suave" />
          <div className="space-y-2 p-4">
            <div className="h-3 w-1/3 rounded-full bg-lila-suave" />
            <div className="h-4 w-4/5 rounded-full bg-lila-suave" />
            <div className="h-4 w-1/2 rounded-full bg-lila-suave" />
          </div>
        </div>
      ))}
    </div>
  );
}