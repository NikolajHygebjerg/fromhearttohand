export function Portrait({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .filter((part) => part !== "1." && part !== "2.")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  return (
    <div className="portrait" role="img" aria-label={`Billede af ${name} kommer snart`}>
      <strong>{initials}</strong>
      <small>Billede kommer snart</small>
    </div>
  );
}

export function Photo({ src, alt }: { src: string | null; alt: string }) {
  if (!src) return <Portrait name={alt} />;
  return <img src={src} alt={alt} />;
}
