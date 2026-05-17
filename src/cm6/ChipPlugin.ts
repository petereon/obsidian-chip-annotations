import {
  Decoration,
  type DecorationSet,
  EditorView,
  ViewPlugin,
  type ViewUpdate,
} from "@codemirror/view";
import { RangeSetBuilder } from "@codemirror/state";
import type { CompiledRule } from "../types";
import { applyRules } from "../RuleEngine";
import { ChipWidget } from "./ChipWidget";

function buildDecorations(
  view: EditorView,
  compiled: CompiledRule[],
): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>();
  const cursor = view.state.selection.main.head;
  const cursorLine = view.state.doc.lineAt(cursor).number;

  // Collect all matches across visible ranges, then sort before adding to
  // RangeSetBuilder which requires ascending `from` positions.
  const allMatches: Array<{ from: number; to: number; chipText: string; color: string }> = [];

  for (const { from, to } of view.visibleRanges) {
    let pos = from;
    while (pos <= to) {
      const line = view.state.doc.lineAt(pos);

      if (line.number !== cursorLine) {
        const matches = applyRules(line.text, line.from, compiled);
        allMatches.push(...matches);
      }

      pos = line.to + 1;
    }
  }

  allMatches.sort((a, b) => a.from - b.from);

  for (const { from, to, chipText, color } of allMatches) {
    builder.add(
      from,
      to,
      Decoration.replace({
        widget: new ChipWidget(chipText, color, from),
      }),
    );
  }

  return builder.finish();
}

export function makeChipPlugin(getCompiled: () => CompiledRule[]) {
  return ViewPlugin.fromClass(
    class {
      decorations: DecorationSet;

      constructor(view: EditorView) {
        this.decorations = buildDecorations(view, getCompiled());
      }

      update(update: ViewUpdate) {
        if (
          update.docChanged ||
          update.selectionSet ||
          update.viewportChanged
        ) {
          this.decorations = buildDecorations(update.view, getCompiled());
        }
      }
    },
    { decorations: (v) => v.decorations },
  );
}
