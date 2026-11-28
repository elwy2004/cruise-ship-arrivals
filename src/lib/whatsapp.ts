/** Builds a wa.me link with a prefilled message, or null when no verified number is set in Site settings. */
export function whatsappLink(number: string | null | undefined, lines: (string | null | undefined | false)[]): string | null {
  if (!number) return null;
  const text = lines.filter(Boolean).join("\n");
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
