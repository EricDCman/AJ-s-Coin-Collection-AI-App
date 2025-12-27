
import React, { useState } from 'react';
import { Coin } from '../types';
import { X, Sparkles, BookOpen, Calendar, MapPin, Search, Image as ImageIcon, RefreshCw, CheckCircle, Copy, Upload, Maximize2, Minimize2 } from 'lucide-react';
import { generateCoinAnalysis } from '../services/geminiService';
import { compressImage } from '../utils/imageUtils';

interface CoinDetailModalProps {
  coin: Coin;
  onClose: () => void;
  onUpdate: (coin: Coin) => void;
}

export const CoinDetailModal: React.FC<CoinDetailModalProps> = ({ coin, onClose, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [isReportExpanded, setIsReportExpanded] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);

  const effectiveObverseUrl = coin.imageUrlObverse || coin.imageUrl;
  const effectiveReverseUrl = coin.imageUrlReverse;

  const handleGenerateReport = async () => {
    setLoading(true);
    try {
      const result = await generateCoinAnalysis(coin);
      onUpdate({ ...coin, analysis: result.text });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, side: 'obverse' | 'reverse') => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await compressImage(file);
      onUpdate({
        ...coin,
        [side === 'obverse' ? 'imageUrlObverse' : 'imageUrlReverse']: base64
      });
    } catch (err) {
      alert("Failed to upload image.");
    }
  };

  const handleCopyToClipboard = () => {
    if (!coin.analysis) return;
    navigator.clipboard.writeText(coin.analysis);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  const handleSearchWeb = (side: string) => {
    const query = `${coin.year} ${coin.country} ${coin.denomination} ${coin.series || ''} ${side}`.trim();
    window.open(`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(query)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      
      {isReportExpanded && (
          <div className="fixed inset-0 z-[60] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 md:p-8 animate-in zoom-in-95 duration-200">
              <div className="bg-white rounded-3xl w-full max-w-4xl h-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-600 rounded-xl text-white shadow-lg shadow-blue-200">
                              <BookOpen className="w-5 h-5" />
                          </div>
                          <div>
                              <h2 className="text-xl font-bold text-slate-900">Numismatic Analysis</h2>
                              <p className="text-xs text-slate-500 font-medium">{coin.year} {coin.denomination}</p>
                          </div>
                      </div>
                      <div className="flex items-center gap-2">
                          <button onClick={handleCopyToClipboard} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold transition-all ${copyFeedback ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                              {copyFeedback ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                              {copyFeedback ? 'Copied!' : 'Copy'}
                          </button>
                          <button onClick={() => setIsReportExpanded(false)} className="p-2 hover:bg-slate-200 rounded-full text-slate-400">
                              <Minimize2 className="w-6 h-6" />
                          </button>
                      </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-8 md:p-12 custom-scrollbar">
                      <div className="prose prose-lg prose-slate max-w-none whitespace-pre-wrap font-sans text-slate-600 leading-relaxed">{coin.analysis}</div>
                  </div>
              </div>
          </div>
      )}

      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col md:flex-row">
        
        <div className="w-full md:w-2/5 bg-slate-50 border-r border-slate-200 p-6 flex flex-col overflow-y-auto">
          <div className="flex justify-between md:hidden mb-4">
            <h2 className="font-bold text-lg text-slate-800">Visuals</h2>
            <button onClick={onClose}><X className="w-6 h-6 text-slate-400" /></button>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6">
              {[ {label: 'Obverse', url: effectiveObverseUrl, side: 'obverse' as const}, {label: 'Reverse', url: effectiveReverseUrl, side: 'reverse' as const} ].map(item => (
                <div key={item.label} className="flex flex-col gap-2">
                    <p className="text-[10px] text-center font-black text-slate-400 uppercase tracking-widest">{item.label}</p>
                    <div className="aspect-square rounded-xl bg-white flex flex-col items-center justify-center overflow-hidden border border-slate-200 shadow-sm relative group">
                        {item.url ? (
                            <img src={item.url} alt={item.label} className="w-full h-full object-contain p-1" />
                        ) : (
                            <div className="text-center space-y-3 p-3">
                                <button onClick={() => handleSearchWeb(item.label)} className="w-full text-[10px] font-black bg-blue-50 text-blue-600 py-2 rounded-lg flex items-center justify-center gap-1 hover:bg-blue-100 transition-colors uppercase tracking-widest">
                                    <Search className="w-3 h-3" /> Search
                                </button>
                                <label className="w-full text-[10px] font-black bg-slate-50 text-slate-400 py-2 rounded-lg flex items-center justify-center gap-1 hover:bg-slate-100 hover:text-slate-600 cursor-pointer transition-colors uppercase tracking-widest">
                                    <Upload className="w-3 h-3" /> Device
                                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, item.side)} />
                                </label>
                            </div>
                        )}
                        {item.url && (
                            <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                <label className="p-3 bg-white rounded-full text-slate-600 hover:text-blue-600 cursor-pointer shadow-xl active:scale-90 transition-transform">
                                    <Upload className="w-5 h-5" />
                                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, item.side)} />
                                </label>
                            </div>
                        )}
                    </div>
                </div>
              ))}
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Calendar className="w-5 h-5" /></div>
              <div><p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Mintage Year</p><p className="text-sm font-bold text-slate-900">{coin.year}</p></div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><MapPin className="w-5 h-5" /></div>
              <div><p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Issuing Country</p><p className="text-sm font-bold text-slate-900">{coin.country}</p></div>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col h-full overflow-hidden bg-white">
          <div className="p-6 border-b border-slate-100 hidden md:flex justify-between items-start bg-white z-10">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">{coin.year} {coin.denomination}</h2>
              <p className="text-slate-500 font-bold text-xs uppercase tracking-[0.2em]">{coin.series || coin.country}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X className="w-6 h-6 text-slate-400" /></button>
          </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-blue-600" /> Professional Analysis
                </h3>
                {coin.analysis && (
                    <button onClick={() => setIsReportExpanded(true)} className="text-[10px] font-black text-blue-600 flex items-center gap-1 hover:underline uppercase tracking-widest">
                        <Maximize2 className="w-3 h-3" /> Full Screen
                    </button>
                )}
              </div>
              
              {coin.analysis ? (
                <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 shadow-inner">
                  <div className="prose prose-sm prose-slate max-w-none whitespace-pre-wrap font-sans text-slate-700 leading-relaxed">{coin.analysis}</div>
                </div>
              ) : (
                <button onClick={handleGenerateReport} disabled={loading} className="w-full py-10 bg-blue-600 text-white rounded-[2.5rem] font-black text-xl hover:bg-blue-700 transition-all flex flex-col items-center justify-center gap-2 shadow-2xl shadow-blue-200 active:scale-[0.98]">
                    {loading ? <RefreshCw className="w-8 h-8 animate-spin" /> : <Sparkles className="w-8 h-8" />} 
                    <span className="uppercase tracking-widest text-sm">{loading ? "Crunching History..." : "Generate AI Numismatic Report"}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
