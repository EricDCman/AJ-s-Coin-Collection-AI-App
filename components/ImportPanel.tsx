import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle, Plus, ArrowLeft, Download, PenTool, Sparkles, Loader2, Trash2, Save, X, ArrowRight } from 'lucide-react';
import { parseExcelFile } from '../utils/excelParser';
import { processImportedData } from '../services/geminiService';
import { Coin } from '../types';
import * as XLSX from 'xlsx';

const COMMON_COUNTRIES = [
  "United States", "United Kingdom", "Canada", "Australia", "China", "Japan", 
  "Germany", "France", "Italy", "Spain", "Mexico", "Brazil", "India", "Russia", 
  "South Africa", "Kuwait", "Saudi Arabia", "United Arab Emirates", "Israel", 
  "Egypt", "Turkey", "Greece", "Netherlands", "Belgium", "Switzerland", "Austria", 
  "Sweden", "Norway", "Denmark", "Finland", "Poland", "Ireland", "New Zealand", 
  "South Korea", "Singapore", "Malaysia", "Thailand", "Indonesia", "Philippines", "Vietnam",
  "Argentina", "Chile", "Colombia", "Peru", "Portugal"
];

interface AddCoinPageProps {
  onImport: (coins: Coin[]) => void;
  existingCountries: string[];
}

type Mode = 'SELECTION' | 'MANUAL' | 'EXCEL' | 'REVIEW';

export const AddCoinPage: React.FC<AddCoinPageProps> = ({ onImport, existingCountries }) => {
  const [mode, setMode] = useState<Mode>('SELECTION');
  const [isDragOver, setIsDragOver] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successCount, setSuccessCount] = useState<number | null>(null);

  // Import Review State
  const [importCandidates, setImportCandidates] = useState<Coin[]>([]);

  // Autocomplete State
  const [countrySuggestions, setCountrySuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Manual Form State
  const [manualForm, setManualForm] = useState<Partial<Coin>>({
    country: 'United States',
    year: '',
    denomination: '',
    condition: 'Circulated',
    quantity: 1,
    purchaseCost: 0,
    faceValueUSD: 0,
    metalContent: '',
    series: ''
  });

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [wrapperRef]);

  const handleCountryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setManualForm({...manualForm, country: val});
    
    if (val.length >= 2) {
        const allCountries = Array.from(new Set([...existingCountries, ...COMMON_COUNTRIES]));
        const filtered = allCountries.filter(c => 
            c.toLowerCase().includes(val.toLowerCase())
        ).slice(0, 6);
        
        setCountrySuggestions(filtered);
        setShowSuggestions(true);
    } else {
        setShowSuggestions(false);
    }
  };

  const selectCountry = (val: string) => {
    setManualForm({...manualForm, country: val});
    setShowSuggestions(false);
  };

  const handleFile = async (file: File) => {
    if (!file) return;
    
    setIsLoading(true);
    setError(null);
    setSuccessCount(null);

    try {
      const rawData = await parseExcelFile(file);
      if (rawData.length === 0) {
        throw new Error("No data found in the spreadsheet.");
      }

      const coins = await processImportedData(rawData);
      setImportCandidates(coins);
      setMode('REVIEW'); // Go to review mode instead of direct import
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to parse file.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualForm.year || !manualForm.denomination) {
        setError("Please fill in at least the Year and Denomination.");
        return;
    }

    const newCoin: Coin = {
        id: `manual-${Date.now()}`,
        year: manualForm.year || 'Unknown',
        country: manualForm.country || 'United States',
        denomination: manualForm.denomination || 'Unknown',
        mintMark: manualForm.mintMark || '',
        condition: manualForm.condition || 'Circulated',
        quantity: Number(manualForm.quantity) || 1,
        description: manualForm.description || '',
        datePurchased: manualForm.datePurchased || new Date().toISOString().split('T')[0],
        purchaseCost: Number(manualForm.purchaseCost) || 0,
        faceValueUSD: Number(manualForm.faceValueUSD) || 0,
        metalContent: manualForm.metalContent || '',
        series: manualForm.series || '',
        dateAdded: new Date().toISOString(),
        currency: 'USD'
    };

    onImport([newCoin]);
    setSuccessCount(1);
    setManualForm({
        country: 'United States',
        year: '',
        denomination: '',
        condition: 'Circulated',
        quantity: 1,
        purchaseCost: 0,
        faceValueUSD: 0,
        description: '',
        mintMark: '',
        metalContent: '',
        series: ''
    });
    setError(null);
  };

  const handleCandidateChange = (id: string, field: keyof Coin, value: any) => {
    setImportCandidates(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const removeCandidate = (id: string) => {
    setImportCandidates(prev => prev.filter(c => c.id !== id));
  };

  const confirmImport = () => {
    onImport(importCandidates);
    setSuccessCount(importCandidates.length);
    setMode('SELECTION');
    setImportCandidates([]);
  };

  const downloadTemplate = () => {
    const ws = XLSX.utils.json_to_sheet([
        { 
            Year: "1944", 
            Country: "United States", 
            Denomination: "Wheat Penny", 
            "Mint Mark": "D", 
            Condition: "Circulated", 
            "Purchase Cost": 0.05, 
            "Date Purchased": "2023-01-15",
            "Metal": "Copper"
        },
        { 
            Year: "2024", 
            "Coin Type": "American Eagle Silver Dollar", 
            "My Notes": "Gift from grandma", 
            Condition: "Mint State", 
            "Cost": 35.00
        }
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Coins");
    XLSX.writeFile(wb, "Coin_Collection_Template.xlsx");
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const onDragLeave = () => {
    setIsDragOver(false);
  };

  const onChangeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  if (mode === 'REVIEW') {
    return (
      <div className="max-w-6xl mx-auto mt-8 px-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-blue-600" />
              Review Import
            </h2>
            <p className="text-slate-500">
              AI found {importCandidates.length} coins. Please review and edit the details before adding to your collection.
            </p>
          </div>
          <div className="flex gap-3">
             <button 
                onClick={() => setMode('EXCEL')}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors font-medium"
             >
                Cancel
             </button>
             <button 
                onClick={confirmImport}
                disabled={importCandidates.length === 0}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-bold shadow-sm flex items-center gap-2 disabled:opacity-50"
             >
                <CheckCircle className="w-5 h-5" />
                Confirm & Add {importCandidates.length} Coins
             </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                        <tr>
                            <th className="px-4 py-3">Year</th>
                            <th className="px-4 py-3">Country</th>
                            <th className="px-4 py-3">Denomination</th>
                            <th className="px-4 py-3">Series / Type (AI Detected)</th>
                            <th className="px-4 py-3">Mint</th>
                            <th className="px-4 py-3">Condition</th>
                            <th className="px-4 py-3 w-10"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {importCandidates.map((coin) => (
                            <tr key={coin.id} className="hover:bg-blue-50/30 transition-colors group">
                                <td className="px-4 py-2">
                                    <input 
                                        type="text" 
                                        value={coin.year}
                                        onChange={(e) => handleCandidateChange(coin.id, 'year', e.target.value)}
                                        className="w-16 p-1 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none"
                                    />
                                </td>
                                <td className="px-4 py-2">
                                    <input 
                                        type="text" 
                                        value={coin.country}
                                        onChange={(e) => handleCandidateChange(coin.id, 'country', e.target.value)}
                                        className="w-full p-1 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none"
                                    />
                                </td>
                                <td className="px-4 py-2">
                                    <input 
                                        type="text" 
                                        value={coin.denomination}
                                        onChange={(e) => handleCandidateChange(coin.id, 'denomination', e.target.value)}
                                        className="w-full p-1 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none"
                                    />
                                </td>
                                <td className="px-4 py-2">
                                    <input 
                                        type="text" 
                                        value={coin.series || ''}
                                        onChange={(e) => handleCandidateChange(coin.id, 'series', e.target.value)}
                                        placeholder="-"
                                        className="w-full p-1 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none font-medium text-blue-700"
                                    />
                                </td>
                                <td className="px-4 py-2">
                                    <input 
                                        type="text" 
                                        value={coin.mintMark || ''}
                                        onChange={(e) => handleCandidateChange(coin.id, 'mintMark', e.target.value)}
                                        placeholder="-"
                                        className="w-12 p-1 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none"
                                    />
                                </td>
                                <td className="px-4 py-2">
                                    <input 
                                        type="text" 
                                        value={coin.condition}
                                        onChange={(e) => handleCandidateChange(coin.id, 'condition', e.target.value)}
                                        className="w-24 p-1 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none"
                                    />
                                </td>
                                <td className="px-4 py-2">
                                    <button 
                                        onClick={() => removeCandidate(coin.id)}
                                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors opacity-0 group-hover:opacity-100"
                                        title="Remove from import"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {importCandidates.length === 0 && (
                <div className="p-12 text-center text-slate-400">
                    No coins to import.
                </div>
            )}
        </div>
        <div className="mt-4 p-4 bg-blue-50 text-blue-700 rounded-lg text-sm flex items-start gap-2">
            <Sparkles className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
                <p className="font-semibold">AI Interpretation Guide:</p>
                <p>We automatically standardized names (e.g., "American Eagle Silver Dollar" → "American Silver Eagle"). Please verify the "Series / Type" column above is correct before confirming.</p>
            </div>
        </div>
      </div>
    );
  }

  if (mode === 'SELECTION') {
      return (
        <div className="max-w-4xl mx-auto mt-12 px-4">
            <h2 className="text-3xl font-bold text-slate-900 mb-2 text-center">Add to Collection</h2>
            <p className="text-slate-500 text-center mb-12">How would you like to add coins today?</p>

            {successCount !== null && (
                <div className="max-w-md mx-auto mb-8 p-4 bg-emerald-50 text-emerald-700 rounded-xl flex items-center gap-3 border border-emerald-100 animate-in fade-in slide-in-from-top-2">
                    <CheckCircle className="w-5 h-5 flex-shrink-0" />
                    <div>
                        <p className="font-bold">Success!</p>
                        <p>{successCount} coins added to your collection.</p>
                    </div>
                </div>
            )}
            
            <div className="grid md:grid-cols-2 gap-8">
                <button 
                    onClick={() => setMode('MANUAL')}
                    className="group relative bg-white p-8 rounded-2xl border-2 border-slate-200 hover:border-blue-500 hover:shadow-xl transition-all text-left"
                >
                    <div className="p-4 bg-blue-50 rounded-full w-fit mb-6 group-hover:bg-blue-600 transition-colors">
                        <PenTool className="w-8 h-8 text-blue-600 group-hover:text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Enter Manually</h3>
                    <p className="text-slate-500">Type in the details for a single coin. Best for adding one or two items at a time.</p>
                </button>

                <button 
                    onClick={() => setMode('EXCEL')}
                    className="group relative bg-white p-8 rounded-2xl border-2 border-slate-200 hover:border-emerald-500 hover:shadow-xl transition-all text-left"
                >
                     <div className="absolute top-4 right-4 flex items-center gap-1 bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full text-xs font-semibold">
                        <Sparkles className="w-3 h-3" />
                        AI Enhanced
                    </div>
                    <div className="p-4 bg-emerald-50 rounded-full w-fit mb-6 group-hover:bg-emerald-600 transition-colors">
                        <FileSpreadsheet className="w-8 h-8 text-emerald-600 group-hover:text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Import from Excel</h3>
                    <p className="text-slate-500">Upload a spreadsheet. Our AI will automatically figure out your column headers and coin details.</p>
                </button>
            </div>
        </div>
      );
  }

  return (
    <div className="max-w-2xl mx-auto mt-8 px-4">
      <button 
        onClick={() => { setMode('SELECTION'); setSuccessCount(null); setError(null); }}
        className="flex items-center text-slate-500 hover:text-slate-800 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Options
      </button>

      {mode === 'MANUAL' && (
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                <PenTool className="w-6 h-6 text-blue-600" />
                Add Single Coin
            </h2>

            {successCount && (
                <div className="mb-6 p-4 bg-emerald-50 text-emerald-700 rounded-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                    <CheckCircle className="w-5 h-5" />
                    Coin added successfully! You can add another below.
                </div>
            )}
             {error && (
                <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    {error}
                </div>
            )}

            <form onSubmit={handleManualSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2 relative" ref={wrapperRef}>
                        <label className="text-sm font-medium text-slate-700">Country</label>
                        <input 
                            type="text" 
                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            value={manualForm.country}
                            onChange={handleCountryChange}
                            onFocus={(e) => e.target.select()}
                            autoComplete="off"
                        />
                        {showSuggestions && countrySuggestions.length > 0 && (
                            <ul className="absolute z-10 w-full bg-white border border-slate-200 rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
                                {countrySuggestions.map((country, idx) => (
                                    <li 
                                        key={idx}
                                        onClick={() => selectCountry(country)}
                                        className="px-4 py-2 hover:bg-blue-50 cursor-pointer text-sm text-slate-700"
                                    >
                                        {country}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Year</label>
                        <input 
                            type="number" 
                            placeholder="e.g. 1922"
                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            value={manualForm.year}
                            onChange={e => setManualForm({...manualForm, year: e.target.value})}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Denomination</label>
                        <input 
                            type="text" 
                            placeholder="e.g. Quarter, Silver Dollar"
                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            value={manualForm.denomination}
                            onChange={e => setManualForm({...manualForm, denomination: e.target.value})}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Mint Mark (Optional)</label>
                        <input 
                            type="text" 
                            placeholder="e.g. D, S, O"
                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            value={manualForm.mintMark}
                            onChange={e => setManualForm({...manualForm, mintMark: e.target.value})}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Series / Type (Optional)</label>
                    <input 
                        type="text" 
                        placeholder="e.g. American Eagle, Morgan Dollar"
                        className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        value={manualForm.series}
                        onChange={e => setManualForm({...manualForm, series: e.target.value})}
                    />
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Condition</label>
                        <select 
                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            value={manualForm.condition}
                            onChange={e => setManualForm({...manualForm, condition: e.target.value})}
                        >
                            <option>Poor</option>
                            <option>Circulated</option>
                            <option>Fine</option>
                            <option>Extremely Fine</option>
                            <option>About Uncirculated</option>
                            <option>Uncirculated</option>
                            <option>Brilliant Uncirculated</option>
                            <option>Mint State</option>
                            <option>Proof</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                         <label className="text-sm font-medium text-slate-700">Metal (Opt.)</label>
                         <input 
                            type="text"
                            placeholder="e.g. Silver"
                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            value={manualForm.metalContent}
                            onChange={e => setManualForm({...manualForm, metalContent: e.target.value})}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                         <label className="text-sm font-medium text-slate-700">Purchase Cost</label>
                         <input 
                            type="number" 
                            step="0.01"
                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            value={manualForm.purchaseCost}
                            onChange={e => setManualForm({...manualForm, purchaseCost: parseFloat(e.target.value)})}
                        />
                    </div>
                    <div className="space-y-2">
                         <label className="text-sm font-medium text-slate-700">Face Value ($)</label>
                         <input 
                            type="number" 
                            step="0.01"
                            placeholder="e.g. 0.25"
                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            value={manualForm.faceValueUSD || ''}
                            onChange={e => setManualForm({...manualForm, faceValueUSD: parseFloat(e.target.value)})}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Date Purchased</label>
                    <input 
                    type="date"
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={manualForm.datePurchased}
                    onChange={e => setManualForm({...manualForm, datePurchased: e.target.value})}
                />
                </div>

                <button 
                    type="submit"
                    className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                    <Plus className="w-5 h-5" />
                    Add Coin to Collection
                </button>
            </form>
        </div>
      )}

      {mode === 'EXCEL' && (
        <>
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Smart Excel Import</h2>
                <p className="text-slate-500">Upload your spreadsheet. We use AI to understand your column headers automatically.</p>
            </div>

            <div 
                className={`
                relative border-2 border-dashed rounded-2xl p-12 transition-all duration-200 text-center mb-8
                ${isDragOver ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-white'}
                ${isLoading ? 'opacity-50 pointer-events-none' : ''}
                `}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
            >
                <input 
                type="file" 
                accept=".xlsx, .xls"
                onChange={onChangeFile}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                
                <div className="flex flex-col items-center gap-4">
                <div className={`p-4 rounded-full ${isDragOver ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
                    {isLoading ? (
                    <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                    ) : (
                    <Upload className="w-8 h-8" />
                    )}
                </div>
                
                <div>
                    <p className="text-lg font-medium text-slate-900">
                    {isLoading ? "Analyzing file with AI..." : "Click to upload or drag and drop"}
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                        {isLoading ? "This may take a moment to interpret your data." : "Excel files only (Max 5MB)"}
                    </p>
                </div>
                </div>
            </div>

            {/* Status Messages */}
            <div className="space-y-4">
                {error && (
                <div className="p-4 bg-red-50 text-red-700 rounded-xl flex items-center gap-3 border border-red-100">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <p>{error}</p>
                </div>
                )}

                <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <FileSpreadsheet className="w-5 h-5 text-blue-600" />
                            <h3 className="font-semibold text-blue-900">Need help formatting?</h3>
                        </div>
                        <button 
                            onClick={downloadTemplate}
                            className="flex items-center gap-2 text-xs bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 transition-colors"
                        >
                            <Download className="w-3 h-3" />
                            Download Template
                        </button>
                    </div>
                    <p className="text-sm text-blue-800">
                        While our AI is smart, using our template guarantees the best results.
                    </p>
                </div>
            </div>
        </>
      )}
    </div>
  );
};