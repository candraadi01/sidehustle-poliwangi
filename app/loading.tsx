export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="animate-pulse space-y-6">
        <div className="h-4 w-36 rounded bg-slate-200" />
        <div className="h-12 max-w-xl rounded-xl bg-slate-200" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-64 rounded-3xl bg-slate-200" />)}
        </div>
      </div>
    </div>
  );
}
