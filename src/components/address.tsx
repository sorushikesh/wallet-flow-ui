// A full address in groups of four characters, so a person can check it character by character.
// The groups are spaced with margins, not spaces, so copying still gives the exact address.
export function Address({ value, className = "" }: { value: string; className?: string }) {
  const groups = value.match(/.{1,4}/g) ?? [];
  return (
    <span className={`font-mono break-all ${className}`} title={value}>
      {groups.map((group, i) => (
        <span key={i} className={`mr-[0.35em] inline-block ${i % 2 ? "opacity-60" : ""}`}>
          {group}
        </span>
      ))}
    </span>
  );
}
