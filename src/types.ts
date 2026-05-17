export interface ChipRule {
  id: string;
  name: string;
  regex: string;
  transform: string;
  color: string;
  enabled: boolean;
}

export interface CompiledRule {
  rule: ChipRule;
  regex: RegExp;
  transform: (match: string, ...groups: string[]) => string;
}

export interface ChipMatch {
  from: number;
  to: number;
  chipText: string;
  color: string;
}
