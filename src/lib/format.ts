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

export function roleLabel(role: "donor" | "family" | "association") {
  if (role === "association") return "Foreningen";
  if (role === "family") return "Familien";
  return "Fadder";
}
