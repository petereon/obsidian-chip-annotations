import type { ChipRule, ChipMatch, CompiledRule } from "./types";

export function compileRule(rule: ChipRule): CompiledRule | null {
  let regex: RegExp;
  let transform: (match: string, ...groups: string[]) => string;

  try {
    regex = new RegExp(rule.regex, "g");
  } catch {
    console.warn(`[chip-annotations] Invalid regex in rule "${rule.name}":`, rule.regex);
    return null;
  }

  try {
    // Rules are user-authored via plugin settings — treat as trusted (same as user scripts in vault).
    // eslint-disable-next-line no-new-func
    const fn = new Function("return " + rule.transform)();
    if (typeof fn !== "function") return null;
    transform = fn as (match: string, ...groups: string[]) => string;
  } catch {
    console.warn(`[chip-annotations] Invalid transform in rule "${rule.name}":`, rule.transform);
    return null;
  }

  return { rule, regex, transform };
}

export function applyRules(
  text: string,
  lineFrom: number,
  compiled: CompiledRule[],
): ChipMatch[] {
  const matches: ChipMatch[] = [];
  const covered: Array<[number, number]> = [];

  for (const { rule, regex, transform } of compiled) {
    regex.lastIndex = 0;
    let m: RegExpExecArray | null;

    while ((m = regex.exec(text)) !== null) {
      const start = m.index;
      const end = start + m[0].length;

      if (m[0].length === 0) {
        regex.lastIndex++;
        continue;
      }

      if (covered.some(([cs, ce]) => start < ce && end > cs)) continue;
      covered.push([start, end]);

      let chipText: string;
      try {
        chipText = String(transform(m[0], ...m.slice(1).map((g) => (g === undefined ? "" : String(g)))));
      } catch {
        console.warn(`[chip-annotations] Transform error in rule "${rule.name}"`);
        continue;
      }

      matches.push({
        from: lineFrom + start,
        to: lineFrom + end,
        chipText,
        color: rule.color,
      });
    }
  }

  return matches.sort((a, b) => a.from - b.from);
}
