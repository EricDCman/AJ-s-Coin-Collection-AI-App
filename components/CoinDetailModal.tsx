import React, { useState } from 'react';
import { Coin } from '../types';
import { X, Sparkles, BookOpen, Calendar, MapPin, Award, Layers, ImageOff } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { generateCoinAnalysis } from '../services/geminiService';

interface CoinDetailModalProps {
  coin: Coin;
  onClose: () => void;
  onUpdate: (coin: Coin) => void;
}

export const CoinDetailModal: React.FC<CoinDetailModalProps> = ({ coin, onClose, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleGenerateReport = async () => {
    setLoading(true);
    setImageError(false); // Reset error state on new generation
    try {
      const result = await generateCoinAnalysis(coin);
      
      const updatedCoin = { 
        ...coin, 
        analysis: result.text,
      };

      // Only update image if the AI found one. 
      // If AI didn't find one, we keep existing (if any), or it remains empty.
      if (result.imageUrl) {
        updatedCoin.imageUrl = result.imageUrl;
      }

      onUpdate(updatedCoin);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col md:flex-row">
        
        {/* Left Side: Visuals & Key Stats */}
        <div className="w-full md:w-1/3 bg-slate-50 border-r border-slate-200 p-6 flex flex-col overflow-y-auto">
          <div className="flex justify-between md:hidden mb-4">
            <h2 className="font-bold text-lg text-slate-800">Coin Details</h2>
            <button onClick={onClose}><X className="w-6 h-6 text-slate-400" /></button>
          </div>

          <div className="aspect-square rounded-xl bg-white mb-6 flex items-center justify-center overflow-hidden border border-slate-200 shadow-sm relative group">
            {loading && !coin.imageUrl ? (
               <div className="flex flex-col items-center justify-center text-slate-400 gap-2">
                 <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                 <span className="text-xs">Finding Image...</span>
               </div>
            ) : coin.imageUrl && !imageError ? (
              <img 
                src={coin.imageUrl} 
                alt={`${coin.year} ${coin.denomination}`} 
                className="w-full h-full object-contain" 
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="text-center p-4 text-slate-400">
                {imageError ? (
                     <div className="flex flex-col items-center">
                        <ImageOff className="w-12 h-12 mb-2 opacity-50" />
                        <span className="text-xs">Image load failed</span>
                     </div>
                ) : (
                    <>
                        <div className="w-20 h-20 rounded-full bg-slate-100 mx-auto mb-3 flex items-center justify-center border-2 border-slate-200">
                        <span className="text-3xl font-serif text-slate-400 font-bold">$</span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium">No Image</p>
                    </>
                )}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200 shadow-sm">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Year</p>
                <p className="text-sm font-semibold text-slate-900">{coin.year} {coin.mintMark && `(${coin.mintMark})`}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200 shadow-sm">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Country</p>
                <p className="text-sm font-semibold text-slate-900">{coin.country}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200 shadow-sm">
              <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Metal</p>
                <p className="text-sm font-semibold text-slate-900">{coin.metalContent || 'Unknown'}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200 shadow-sm">
              <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Grade</p>
                <p className="text-sm font-semibold text-slate-900">{coin.condition}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Analysis & Content */}
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-white">
          <div className="p-6 border-b border-slate-100 hidden md:flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{coin.year} {coin.denomination}</h2>
              <p className="text-slate-500 font-medium">{coin.series || coin.country}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <X className="w-6 h-6 text-slate-400" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
            <div className="mb-8">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" />
                Numismatic Analysis
              </h3>
              
              {coin.analysis ? (
                <div className="prose prose-sm prose-slate max-w-none bg-slate-50 p-6 rounded-xl border border-slate-100 max-h-96 overflow-y-auto custom-scrollbar">
                  <ReactMarkdown>{coin.analysis}</ReactMarkdown>
                </div>
              ) : (
                <div className="bg-slate-50 rounded-xl p-8 text-center border border-dashed border-slate-300">
                  <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <h4 className="text-slate-900 font-semibold mb-2">Unlock Coin Insights</h4>
                  <p className="text-slate-500 text-sm mb-6 max-w-xs mx-auto">
                    Use AI to discover the history, symbolism, and design details of this specific coin.
                    We will also try to find a reference image.
                  </p>
                  <button 
                    onClick={handleGenerateReport}
                    disabled={loading}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-70 flex items-center gap-2 mx-auto"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Analyzing & Searching Image...
                      </>
                    ) : (
                      <>Generate AI Report</>
                    )}
                  </button>
                </div>
              )}
            </div>

            {coin.valuationNotes && (
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                   Valuation Summary
                </h3>
                <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-100 text-sm text-emerald-900 leading-relaxed">
                   {coin.valuationNotes}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};