/** Turns "2025-08" into "ago. de 2025" (pt) or "Aug 2025" (en). */
export function formatMonth(value: string, lang: "pt" | "en") {
  const [year, month] = value.split("-").map(Number);
  return new Intl.DateTimeFormat(lang === "pt" ? "pt-BR" : "en-US", {
    month: "short",
    year: "numeric",
  }).format(new Date(year, month - 1));
}
