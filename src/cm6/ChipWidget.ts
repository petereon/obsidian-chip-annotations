import { EditorView, WidgetType } from "@codemirror/view";

export class ChipWidget extends WidgetType {
  constructor(
    private chipText: string,
    private color: string,
    private matchFrom: number,
  ) {
    super();
  }

  eq(other: ChipWidget): boolean {
    return (
      this.chipText === other.chipText &&
      this.color === other.color &&
      this.matchFrom === other.matchFrom
    );
  }

  toDOM(view: EditorView): HTMLElement {
    const span = document.createElement("span");
    span.className = "chip-annotation";
    span.textContent = this.chipText;
    span.setAttribute("aria-label", this.chipText);

    span.style.setProperty("--chip-color", this.color);

    span.addEventListener("click", (e) => {
      e.preventDefault();
      view.dispatch({
        selection: { anchor: this.matchFrom },
        scrollIntoView: true,
      });
      view.focus();
    });

    return span;
  }

  ignoreEvent(): boolean {
    return false;
  }
}
