import { Compartment, Prec } from "@codemirror/state";
import { Plugin } from "obsidian";
import { compileRule } from "./src/RuleEngine";
import { makeChipPlugin } from "./src/cm6/ChipPlugin";
import { processElement } from "./src/PostProcessor";
import { ChipAnnotationsSettingsTab } from "./src/SettingsTab";
import { DEFAULT_SETTINGS, type PluginSettings } from "./src/settings";
import type { CompiledRule } from "./src/types";

export default class ChipAnnotationsPlugin extends Plugin {
  settings: PluginSettings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  private compartment = new Compartment();
  private compiled: CompiledRule[] = [];

  async onload(): Promise<void> {
    await this.loadSettings();
    this.rebuildCompiled();

    this.addSettingTab(new ChipAnnotationsSettingsTab(this.app, this));

    this.registerEditorExtension(
      Prec.high(this.compartment.of(makeChipPlugin(() => this.compiled))),
    );

    this.registerMarkdownPostProcessor((el, ctx) => {
      processElement(el, ctx, this.compiled);
    });
  }

  reloadExtension(): void {
    this.rebuildCompiled();
    this.app.workspace.iterateAllLeaves((leaf): void => {
      const view = (leaf.view as any)?.editor?.cm;
      if (view) {
        view.dispatch({
          effects: this.compartment.reconfigure(
            makeChipPlugin(() => this.compiled),
          ),
        });
      }
    });
  }

  private rebuildCompiled(): void {
    this.compiled = this.settings.rules
      .filter((r) => r.enabled)
      .map(compileRule)
      .filter((r): r is CompiledRule => r !== null);
  }

  async loadSettings(): Promise<void> {
    this.settings = Object.assign(
      JSON.parse(JSON.stringify(DEFAULT_SETTINGS)),
      await this.loadData(),
    );
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }
}
