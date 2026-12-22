export default function Loading() {
  return (
    <div role="status" className="page animate-pulse pt-12">
      <span className="sr-only">Loading</span>
      <div className="h-12 w-2/3 max-w-md rounded-xl bg-mesa" />
      <div className="mt-10 space-y-3">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-14 rounded-xl bg-mesa" />
        ))}
      </div>
    </div>
  );
}
