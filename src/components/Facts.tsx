export default function Facts({ facts }: { facts: { value: string; label: string }[] }) {
  if (!facts.length) return null;
  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-3">
      {facts.map((f) => (
        <div key={f.value} className="max-w-[17rem]">
          <dt className="font-display text-3xl font-extrabold tracking-tight">{f.value}</dt>
          <dd className="text-sm text-muted">{f.label}</dd>
        </div>
      ))}
    </dl>
  );
}
