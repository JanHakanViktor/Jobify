export function CoverLetterEditor({
  value,
  onChange
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <textarea
      className="min-h-96 w-full rounded border border-slate-300 bg-white p-3 text-sm leading-6 outline-none focus:border-pine"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
