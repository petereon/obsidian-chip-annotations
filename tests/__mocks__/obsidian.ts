export class Plugin {}
export class PluginSettingTab {}
export class Setting {
  setName() { return this; }
  setDesc() { return this; }
  addText(cb: (t: any) => any) { cb({ setValue: () => ({ onChange: () => ({}) }) }); return this; }
  addToggle(cb: (t: any) => any) { cb({ setValue: () => ({ onChange: () => ({}) }) }); return this; }
  addTextArea(cb: (t: any) => any) { cb({ setValue: () => ({ onChange: () => ({}) }) }); return this; }
  addButton(cb: (t: any) => any) { cb({ setButtonText: () => ({ onClick: () => ({}) }) }); return this; }
}
export class Notice { constructor(_msg: string) {} }
