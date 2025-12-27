
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle, Plus, ArrowLeft, Download, PenTool, Sparkles, Loader2, Trash2, Save, X, ArrowRight, Copy, AlertTriangle, Database, Image as ImageIcon, Home, Info, HelpCircle, Award, Camera, Aperture, RefreshCw, Zap, FlipHorizontal, DollarSign, Tag, Calendar, ShieldCheck } from 'lucide-react';
import { parseExcelFile, downloadExcelTemplate } from '../utils/excelParser';
import { processImportedData, identifyCoinFromImage, IdentificationResult } from '../services/geminiService';
import { compressImage } from '../utils/imageUtils';
import { Coin } from '../types';

interface AddCoinPageProps {
  onImport: (coins: Coin[]) => void;
  onRestore: (coins: Coin[]) => void;
  existingCountries: string[];
  existingCoins: Coin[];
  onGoToDashboard: () => void;
}

type Mode = 'SELECTION' | 'MANUAL' | 'EXCEL' | 'FILE_IDENTIFY' | 'REVIEW';

export const AddCoinPage: React.FC<AddCoinPageProps> = ({ onImport, onRestore, existingCountries, existingCoins, onGoToDashboard }) => {
  const [mode, setMode] = useState<Mode>('SELECTION');
  const [isLoading, setIsLoading] = useState(false);
  const [importProgress, setImportProgress] = useState({ current: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);
  const [successCount, setSuccessCount] = useState<number | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [importCandidates, setImportCandidates] = useState<Coin[]>([]);
  const [manualForm, setManualForm] = useState<Partial<Coin>>({
    country: 'United States', year: '', denomination: '', condition: 'Circulated', quantity: 1, purchaseCost: 0, datePurchased: new Date().toISOString().split('T')[0]
  });

  const handleExcelUpload = async (file: File) => {
    setIsLoading(true);
    setImportProgress({ current: 0, total: 0 });
    try {
      const rawData = await parseExcelFile(file);
      const validRows = rawData.filter(row => row.Year || row.year || row.Denomination || row.denomination);
      if (validRows.length > 0) {
        const processed = await processImportedData(validRows, (current, total) => {
            setImportProgress({ current, total });
        });
        setImportCandidates(processed);
        setMode('REVIEW');
      } else {
        setError("No valid coin data found.");
      }
    } catch (err) {
      setError("Failed to parse file.");
    } finally {
      setIsLoading(false);
    }
  };

  const finalizeImport = () => {
    onImport(importCandidates);
    setSuccessCount(importCandidates.length);
    setImportCandidates([]);
    setMode('SELECTION');
  };

  if (mode === 'SELECTION') {
    return (
      <div className="max-w-4xl mx-auto mt-12 px-4 space-y-12 pb-20">
        <div className="text-center space-y-4">
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">Expand Collection</h2>
          <p className="text-slate-500 text-lg">Choose a way to add your coins.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button onClick={() => setIsCameraOpen(true)} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl transition-all">
            <Camera className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold">Scan with Camera</h3>
          </button>
          <button onClick={() => setMode('EXCEL')} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl transition-all">
            <FileSpreadsheet className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold">Import Spreadsheet</h3>
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'EXCEL') {
    return (
      <div className="max-w-2xl mx-auto mt-12 p-8 bg-white rounded-3xl border border-slate-200 shadow-xl">
        <button onClick={() => setMode('SELECTION')} className="flex items-center gap-2 mb-8"><ArrowLeft className="w-4 h-4" /> Back</button>
        <div className="text-center space-y-6">
          <h2 className="text-2xl font-bold">Import from Excel</h2>
          <input type="file" accept=".xlsx" className="hidden" id="excel-input" onChange={(e) => e.target.files?.[0] && handleExcelUpload(e.target.files[0])} />
          <label htmlFor="excel-input" className="cursor-pointer block border-2 border-dashed rounded-2xl p-12 hover:border-emerald-400">
            <Upload className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="font-bold text-emerald-600">Click to Upload</p>
          </label>
        </div>
        {isLoading && (
          <div className="mt-8 space-y-4 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mx-auto" />
            <p className="text-sm font-bold">Processing: {importProgress.current} / {importProgress.total}</p>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'REVIEW') {
    return (
      <div className="max-w-4xl mx-auto mt-8 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Review Candidates</h2>
          <button onClick={finalizeImport} className="bg-blue-600 text-white px-8 py-2 rounded-xl font-bold shadow-lg">Finalize ({importCandidates.length})</button>
        </div>
        <div className="bg-white rounded-2xl border overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b">
              <tr><th className="px-6 py-4">Item</th><th className="px-6 py-4">Qty</th><th className="px-6 py-4 text-right">Cost</th></tr>
            </thead>
            <tbody className="divide-y">
              {importCandidates.map((c, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-bold">{c.year} {c.denomination}</td>
                  <td className="px-6 py-4">{c.quantity}</td>
                  <td className="px-6 py-4 text-right">${c.purchaseCost?.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return <div>Manual entry and other modes...</div>;
};
