import { App, Notice } from 'obsidian';

function addRowToCSV(csvString: string, newRow: string) {
    // Split the CSV string into an array of rows
    const rows = csvString.split('\n');

    // Remove any empty rows
    const nonEmptyRows = rows.filter(row => row.trim() !== '');
    nonEmptyRows.push(newRow);

    // Sort the rows by the "date" column
    nonEmptyRows.sort((row1, row2) => {
        const date1 = new Date(row1.split(',')[0]);
        const date2 = new Date(row2.split(',')[0]);
        return date1 > date2 ? -1 : 1;
    });

    // Join the rows back into a string and return it
    return nonEmptyRows.join('\n');
}




export async function writeWeightToCsv(app: App, weight: string, date: string, path: string) {

    const newRow = `${date},${weight},`;

    try {
        const csvContent = await app.vault.adapter.read(path);
        const updatedCSV = addRowToCSV(csvContent, newRow);
        await app.vault.adapter.write(path, updatedCSV);
    } catch (error) {
        new Notice('Failed to add weight to csv file.');
        console.error(error);
    }
}

export async function readVaultFile(path: string) {
    return await app.vault.adapter.read(path);
}

export async function writeVaultFile(app: App, fileContent: string, path: string) {
    return await app.vault.adapter.write(path, fileContent);
}
