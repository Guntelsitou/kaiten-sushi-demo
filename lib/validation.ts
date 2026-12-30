// Shared by the booking form (browser) and the API (server), so both apply the same rules.

/** Letters (accents, ñ, ü…) in words separated by a single space or hyphen. No digits or symbols. */
export const NAME_RE = /^\p{L}+(?:[ -]\p{L}+)*$/u;
export const NAME_MIN = 2;
export const NAME_MAX = 60;

/** Exactly 9 digits, nothing else. */
export const PHONE_RE = /^\d{9}$/;

/** Trims and collapses repeated spaces, so "  Ana   María " becomes "Ana María". */
export const tidyName = (value: string) => value.trim().replace(/\s+/g, " ");

export function nameProblem(value: string): string | null {
  const name = tidyName(value);
  if (!name) return "Escribe a nombre de quién va la reserva.";
  if (name.length < NAME_MIN || name.length > NAME_MAX) return `El nombre debe tener entre ${NAME_MIN} y ${NAME_MAX} letras.`;
  if (!NAME_RE.test(name)) return "El nombre solo puede llevar letras, sin números ni símbolos.";
  return null;
}

/** What the phone field keeps while typing or pasting: digits only, without a +34 / 0034 prefix, at most 9. */
export function phoneInput(value: string) {
  let digits = value.replace(/\D/g, "");
  // More than 9 digits starting with 34 / 0034 means the Spanish prefix was typed or pasted.
  if (digits.length > 9) digits = digits.replace(/^(00)?34/, "");
  return digits.slice(0, 9);
}

export function phoneProblem(value: string): string | null {
  return PHONE_RE.test(value) ? null : "El teléfono tiene que tener 9 cifras, solo números.";
}
