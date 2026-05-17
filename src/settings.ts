import type { ChipRule } from "./types";

export interface PluginSettings {
  rules: ChipRule[];
}

export const DEFAULT_SETTINGS: PluginSettings = {
  rules: [
    {
      id: "due-date",
      name: "Due date",
      regex: "\\[due::\\s*(\\d{4}-\\d{2}-\\d{2}(?:\\s+\\d{2}:\\d{2})?)\\]",
      transform: "(_, date) => `📅 ${date}`",
      color: "var(--color-orange)",
      enabled: true,
    },
  ],
};
