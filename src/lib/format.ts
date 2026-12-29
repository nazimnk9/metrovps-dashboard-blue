/** Two-letter initials for avatars. */
export const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

/** True when the date is less than `days` away (or already past). */
export const dueWithin = (iso: string, days: number) => Date.parse(iso) - Date.now() < days * 86_400_000;
