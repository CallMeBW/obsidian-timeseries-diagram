import { App, Modal, Setting } from 'obsidian';

export class SampleModal extends Modal {
  weight: string;
  date: string;
  onSubmit: (weight: string, date: string) => void;

  constructor(app: App, onSubmit: (weight: string, date: string) => void) {
    super(app);
    this.onSubmit = onSubmit;
    const date = new Date();
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    this.date = `${year}.${month}.${day}`;
  }

  onOpen() {
    const { contentEl: modal } = this;

    modal.createEl("h1", { text: "Gewicht erfassen" });

    const settingWeight = new Setting(modal)
      .setName("Datum")
      .addText((text) =>
        text.onChange((value) => {
          this.date = value
        }));
    (settingWeight.controlEl.children[0] as HTMLInputElement).value = this.date


    new Setting(modal)
      .setName("Gewicht in kg")
      .addText((text) =>
        text.onChange((value) => {
          this.weight = value
        }));

    new Setting(modal).addButton((btn) => btn.setButtonText("Erfassen")
      .setCta()
      .onClick(() => {
        const isDecimalFormatValid = /^\d+(\.\d+)?$/.test(this.weight);
        const isDateFormatValid = /^(\d{4})\.(0[1-9]|1[0-2])\.(0[1-9]|[12][0-9]|3[01])$/.test(this.date);
        if(!isDecimalFormatValid || !isDateFormatValid){
          return;
        }
        this.close();
        this.onSubmit(this.weight, this.date);
      }));
  }

  onClose() {
    let { contentEl } = this;
    contentEl.empty();
  }
}