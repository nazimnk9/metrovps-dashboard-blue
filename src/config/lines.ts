import { GROUPS, activeItem, type NavGroup, type NavSection } from "@/config/nav";

/** Every area of the console is a transit line with its own colour. */
export const LINES: Record<NavSection, { key: string; code: string; color: string }> = {
  General: { key: "general", code: "G", color: "var(--line-general)" },
  Infrastructure: { key: "infrastructure", code: "I", color: "var(--line-infra)" },
  Business: { key: "business", code: "B", color: "var(--line-business)" },
  Account: { key: "account", code: "A", color: "var(--line-account)" },
};

/** Where a path sits on the map: its group, its station number and its line. */
export function locate(path: string) {
  const current = activeItem(path);
  const group: NavGroup = GROUPS.find((g) => g.items.some((i) => i.href === current?.href)) ?? GROUPS[0]!;
  const index = Math.max(0, group.items.findIndex((i) => i.href === current?.href));
  const before = GROUPS.slice(0, GROUPS.indexOf(group)).filter((g) => g.section === group.section).reduce((n, g) => n + g.items.length, 0);
  return { current, group, line: LINES[group.section], station: `${LINES[group.section].code}${String(before + index + 1).padStart(2, "0")}` };
}
