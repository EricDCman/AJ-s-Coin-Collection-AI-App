
import * as XLSX from 'xlsx';
import { Coin } from '../types';

export const parseExcelFile = async (file: File): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const targetSheetName = workbook.SheetNames.find(name => name.toUpperCase() === "ENTER COINS") || workbook.SheetNames[0];
        const sheet = workbook.Sheets[targetSheetName];
        const jsonData = XLSX.utils.sheet_to_json(sheet);
        resolve(jsonData);
      } catch (error) { reject(error); }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};

export const exportCollectionToExcel = (coins: Coin[]) => {
  const data = coins.map(coin => ({
    "Year": coin.year,
    "Country": coin.country,
    "Denomination": coin.denomination,
    "Mint Mark": coin.mintMark || '',
    "Formal Series": coin.series || '',
    "Theme": coin.theme || '',
    "Design Detail": coin.design || '',
    "Set / Program": coin.setName || '',
    "Condition": coin.condition,
    "Quantity": coin.quantity,
    "Cost": coin.purchaseCost || 0,
    "Est. Value Max ($)": coin.estimatedValueMax || 0,
    "Description": coin.description || ''
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "My Collection");
  XLSX.writeFile(wb, `Numisma_Collection_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export const downloadExcelTemplate = () => {
  const templateData = [{
    "Year": "e.g. 1964",
    "Country": "e.g. United States",
    "Denomination": "e.g. Quarter",
    "Mint Mark": "e.g. D",
    "Condition": "e.g. Uncirculated",
    "Quantity": "1",
    "Cost": "0.00",
    "Series": "e.g. Washington Quarter",
    "Theme": "Optional",
    "Design Detail": "Optional",
    "Metal Content": "e.g. 90% Silver",
    "Personal Notes": "Optional"
  }];

  const ws = XLSX.utils.json_to_sheet(templateData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Enter Coins");
  
  // Set column widths for better UX
  const wscols = [
    {wch: 10}, {wch: 20}, {wch: 15}, {wch: 10}, {wch: 15}, 
    {wch: 10}, {wch: 10}, {wch: 25}, {wch: 20}, {wch: 20}, 
    {wch: 15}, {wch: 30}
  ];
  ws['!cols'] = wscols;

  XLSX.writeFile(wb, "Numisma_Import_Template.xlsx");
};
