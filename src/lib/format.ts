export function kr(amount: number) {
  return `${new Intl.NumberFormat("da-DK").format(amount)} kr.`;
}

export function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("da-DK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

export function emailParts(text: string) {
  const parts: { text: string; email: boolean }[] = [];
  const pattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ text: text.slice(last, index), email: false });
    parts.push({ text: match[0], email: true });
    last = index + match[0].length;
  }
  if (last < text.length || parts.length === 0) parts.push({ text: text.slice(last), email: false });
  return parts;
}

export function firstName(name: string) {
  const part = name.trim().split(/\s+/)[0];
  return part || name;
}

export function roleLabel(role: "donor" | "family" | "association") {
  if (role === "association") return "Foreningen";
  if (role === "family") return "Familien";
  return "Fadder";
}
