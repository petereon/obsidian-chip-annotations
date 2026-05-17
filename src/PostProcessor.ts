import type { MarkdownPostProcessorContext } from "obsidian";
import type { CompiledRule } from "./types";
import { applyRules } from "./RuleEngine";

export function processElement(
  el: HTMLElement,
  _ctx: MarkdownPostProcessorContext,
  compiled: CompiledRule[],
): void {
  processNode(el, compiled);
}

function processNode(node: Node, compiled: CompiledRule[]): void {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent ?? "";
    const matches = applyRules(text, 0, compiled);
    if (matches.length === 0) return;

    const frag = document.createDocumentFragment();
    let cursor = 0;

    for (const { from, to, chipText, color } of matches) {
      if (cursor < from) {
        frag.appendChild(document.createTextNode(text.slice(cursor, from)));
      }
      const chip = document.createElement("span");
      chip.className = "chip-annotation";
      chip.textContent = chipText;
      chip.style.setProperty("--chip-color", color);
      frag.appendChild(chip);
      cursor = to;
    }

    if (cursor < text.length) {
      frag.appendChild(document.createTextNode(text.slice(cursor)));
    }

    node.parentNode?.replaceChild(frag, node);
    return;
  }

  // Skip code blocks — don't chip-ify text inside <pre> or <code>
  if (node instanceof Element && (node.tagName === "PRE" || node.tagName === "CODE")) {
    return;
  }

  // Recurse into child nodes — clone list to avoid mutation during iteration
  for (const child of Array.from(node.childNodes)) {
    processNode(child, compiled);
  }
}
