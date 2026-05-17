import { App, PluginSettingTab, Setting } from "obsidian";
import type { ChipRule } from "./types";
import type { PluginSettings } from "./settings";

interface PluginHost {
  settings: PluginSettings;
  saveSettings(): Promise<void>;
  reloadExtension(): void;
}

export class ChipAnnotationsSettingsTab extends PluginSettingTab {
  private plugin: PluginHost;

  constructor(app: App, plugin: PluginHost) {
    super(app, plugin as never);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "Chip Annotations" });
    containerEl.createEl("p", {
      text: "Each rule matches a regex pattern and transforms the match into chip text. " +
            "Transform is a JS arrow function: (fullMatch, ...captureGroups) => string.",
      cls: "setting-item-description",
    });

    for (const rule of this.plugin.settings.rules) {
      this.renderRuleCard(containerEl, rule);
    }

    new Setting(containerEl).addButton((btn) =>
      btn.setButtonText("Add rule").onClick(async () => {
        this.plugin.settings.rules.push({
          id: crypto.randomUUID(),
          name: "New rule",
          regex: "",
          transform: "(match) => match",
          color: "var(--interactive-accent)",
          enabled: true,
        });
        await this.plugin.saveSettings();
        this.plugin.reloadExtension();
        this.display();
      }),
    );
  }

  private renderRuleCard(containerEl: HTMLElement, rule: ChipRule): void {
    const card = containerEl.createDiv({ cls: "chip-rule-card" });

    new Setting(card)
      .setName("Name")
      .addText((t) =>
        t.setValue(rule.name).onChange(async (v) => {
          rule.name = v;
          await this.plugin.saveSettings();
        }),
      )
      .addToggle((t) =>
        t.setValue(rule.enabled).onChange(async (v) => {
          rule.enabled = v;
          await this.plugin.saveSettings();
          this.plugin.reloadExtension();
        }),
      )
      .addButton((btn) =>
        btn.setButtonText("Delete").onClick(async () => {
          this.plugin.settings.rules = this.plugin.settings.rules.filter(
            (r) => r.id !== rule.id,
          );
          await this.plugin.saveSettings();
          this.plugin.reloadExtension();
          this.display();
        }),
      );

    new Setting(card)
      .setName("Regex")
      .setDesc("Pattern source, no flags. Capture groups become transform arguments.")
      .addText((t) =>
        t.setValue(rule.regex).onChange(async (v) => {
          rule.regex = v;
          await this.plugin.saveSettings();
          this.plugin.reloadExtension();
        }),
      );

    new Setting(card)
      .setName("Transform")
      .setDesc("JS arrow function: (fullMatch, ...groups) => string")
      .addTextArea((t) => {
        t.setValue(rule.transform).onChange(async (v) => {
          rule.transform = v;
          await this.plugin.saveSettings();
          this.plugin.reloadExtension();
        });
        t.inputEl.rows = 2;
        t.inputEl.style.fontFamily = "monospace";
        t.inputEl.style.fontSize = "12px";
        return t;
      });

    new Setting(card)
      .setName("Color")
      .setDesc("Any CSS value: var(--color-orange), #ff6b6b, rgba(...)")
      .addText((t) =>
        t.setValue(rule.color).onChange(async (v) => {
          rule.color = v;
          await this.plugin.saveSettings();
          this.plugin.reloadExtension();
        }),
      );
  }
}
