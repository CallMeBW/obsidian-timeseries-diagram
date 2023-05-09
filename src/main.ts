import { Notice, Plugin, addIcon } from 'obsidian';
import { SampleModal } from './weightModal'
import { readVaultFile, writeVaultFile, writeWeightToCsv } from './io';
import { createAlltimeWeightChartUrl, createCurrentWeekWeightChartUrl } from './weightchart';
import { chartIcon, convertToMarkdownTable, createImageTag, scaleIcon } from './utils';

export default class MyPlugin extends Plugin {
	csvPath = 'gewicht.csv';
	markdownPath = 'Gewicht.md';


	async createDiagramAndUpdateMdFile(){
		let fileContent = "*Diese Seite wird automatisch generiert*\n\n"
		fileContent += '## Diese Woche'
		fileContent += createImageTag(await createCurrentWeekWeightChartUrl(this.app, this.csvPath))
		fileContent += '\n\n## Aller Zeiten\n**(Wochendurchschnitte)**\n'
		fileContent += createImageTag(await createAlltimeWeightChartUrl(this.app, this.csvPath))
		fileContent += createImageTag(await createAlltimeWeightChartUrl(this.app, this.csvPath))
		try{
			const csvContent = await readVaultFile(this.csvPath);
			const markdownTable = convertToMarkdownTable(csvContent);
			await writeVaultFile(this.app, fileContent, this.markdownPath);
			new Notice('Gewicht.md wurde aktualisiert');
		} catch(e) {
			new Notice('Fehler aufgetreten');
			console.error(e);
		}
	}

	onWeightEntered = (weight: string, date: string) => {
		writeWeightToCsv(this.app, weight, date, this.csvPath)
			.then(() => this.createDiagramAndUpdateMdFile())
			.catch(e => {
					new Notice('Fehler aufgetreten');
					console.error(e);
			});
	}

	async onload() {
		addIcon("scale", scaleIcon);
		addIcon("chart", chartIcon);
		this.addRibbonIcon('scale', 'Gewicht erfassen', (evt: MouseEvent) => {
			new SampleModal(this.app, this.onWeightEntered).open();
		});
		this.addRibbonIcon('chart', 'Gewicht.md aktualisieren', (evt: MouseEvent) => {
			this.createDiagramAndUpdateMdFile();
		});

		this.addCommand({
			id: 'open-weight_tracking-modal',
			name: 'Gewicht erfassen',
			callback: () => new SampleModal(this.app, this.onWeightEntered).open()
		});

		this.addCommand({
			id: 'update-weight-md',
			name: 'Auto-Generiere Gewicht.md Datei',
			callback: () => this.createDiagramAndUpdateMdFile()
		});
	}

	onunload() {}
}

