import { compileRule, applyRules } from "../src/RuleEngine";
import type { ChipRule } from "../src/types";

function rule(overrides: Partial<ChipRule> = {}): ChipRule {
  return {
    id: "test",
    name: "Test",
    regex: "\\[tag::\\s*([^\\]]+)\\]",
    transform: "(_, v) => v",
    color: "red",
    enabled: true,
    ...overrides,
  };
}

describe("compileRule", () => {
  it("returns CompiledRule for valid regex and transform", () => {
    const result = compileRule(rule());
    expect(result).not.toBeNull();
  });

  it("returns null for invalid regex", () => {
    expect(compileRule(rule({ regex: "[invalid" }))).toBeNull();
  });

  it("returns null for transform that does not return a function", () => {
    expect(compileRule(rule({ transform: "42" }))).toBeNull();
  });

  it("returns null for transform with syntax error", () => {
    expect(compileRule(rule({ transform: "((( broken" }))).toBeNull();
  });
});

describe("applyRules", () => {
  const compiled = compileRule(rule())!;

  it("returns match with chipText for matching text", () => {
    const matches = applyRules("[tag:: hello]", 0, [compiled]);
    expect(matches).toHaveLength(1);
    expect(matches[0].chipText).toBe("hello");
    expect(matches[0].from).toBe(0);
    expect(matches[0].to).toBe(13);
  });

  it("returns empty array for no match", () => {
    expect(applyRules("no annotations here", 0, [compiled])).toHaveLength(0);
  });

  it("returns multiple matches on same line", () => {
    const matches = applyRules("[tag:: a] foo [tag:: b]", 0, [compiled]);
    expect(matches).toHaveLength(2);
    expect(matches[0].chipText).toBe("a");
    expect(matches[1].chipText).toBe("b");
  });

  it("first rule wins when two rules match same text", () => {
    const r1 = compileRule(rule({ id: "r1", regex: "\\[tag::\\s*([^\\]]+)\\]", transform: "(_, v) => `first:${v}`", color: "blue" }))!;
    const r2 = compileRule(rule({ id: "r2", regex: "\\[tag::\\s*([^\\]]+)\\]", transform: "(_, v) => `second:${v}`", color: "green" }))!;
    const matches = applyRules("[tag:: x]", 0, [r1, r2]);
    expect(matches).toHaveLength(1);
    expect(matches[0].chipText).toBe("first:x");
    expect(matches[0].color).toBe("blue");
  });

  it("skips match when transform throws", () => {
    const bad = compileRule(rule({ transform: "() => { throw new Error('boom') }" }))!;
    const matches = applyRules("[tag:: x]", 0, [bad]);
    expect(matches).toHaveLength(0);
  });

  it("offsets from by lineFrom", () => {
    const matches = applyRules("[tag:: x]", 100, [compiled]);
    expect(matches[0].from).toBe(100);
    expect(matches[0].to).toBe(109);
  });

  it("does not infinite loop on zero-width match regex", () => {
    const zeroWidth = compileRule(rule({ regex: "a*" }))!;
    const matches = applyRules("bbb", 0, [zeroWidth]);
    // Zero-width matches on a*; result may be empty or have limited matches — crucially, must terminate
    expect(Array.isArray(matches)).toBe(true);
  });
});
