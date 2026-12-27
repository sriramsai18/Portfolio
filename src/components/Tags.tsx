export default function Tags({ items, label = "Built with" }: { items: string[]; label?: string }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
      {items.map((t) => <li key={t}>{t}</li>)}
    </ul>
  );
}
