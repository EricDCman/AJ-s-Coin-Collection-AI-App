import React, { useState, useEffect } from 'react';
import { Coin } from '../types';
import { X, Save, PenTool } from 'lucide-react';

interface EditCoinModalProps {
  coin: Coin;
  onClose: () => void;
  onSave: (coin: Coin) => void;
}

export const EditCoinModal: React.FC<EditCoinModalProps> = ({ coin, onClose, onSave }) => {
  const [formData, setFormData] = useState<Coin>(coin);

  useEffect(() => {
    setFormData(coin);
  }, [coin]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (field: keyof Coin, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
                <PenTool className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Edit Coin Details</h2>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6 flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Country</label>
                    <input 
                        type="text" 
                        className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        value={formData.country}
                        onChange={e => handleChange('country', e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Year</label>
                    <input 
                        type="text" 
                        className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        value={formData.year}
                        onChange={e => handleChange('year', e.target.value)}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Denomination</label>
                    <input 
                        type="text" 
                        className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        value={formData.denomination}
                        onChange={e => handleChange('denomination', e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Mint Mark</label>
                    <input 
                        type="text" 
                        placeholder="Optional (e.g. D, S)"
                        className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        value={formData.mintMark || ''}
                        onChange={e => handleChange('mintMark', e.target.value)}
                    />
                </div>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Series / Type</label>
                <input 
                    type="text" 
                    placeholder="Optional (e.g. American Eagle, Morgan Dollar)"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    value={formData.series || ''}
                    onChange={e => handleChange('series', e.target.value)}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2 col-span-1">
                    <label className="text-sm font-medium text-slate-700">Condition</label>
                    <select 
                        className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        value={formData.condition}
                        onChange={e => handleChange('condition', e.target.value)}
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
                <div className="space-y-2 col-span-1">
                        <label className="text-sm font-medium text-slate-700">Purchase Cost</label>
                        <input 
                        type="number" 
                        step="0.01"
                        className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        value={formData.purchaseCost}
                        onChange={e => handleChange('purchaseCost', parseFloat(e.target.value) || 0)}
                    />
                </div>
                <div className="space-y-2 col-span-1">
                        <label className="text-sm font-medium text-slate-700">Metal (Opt)</label>
                        <input 
                        type="text"
                        className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        value={formData.metalContent || ''}
                        onChange={e => handleChange('metalContent', e.target.value)}
                    />
                </div>
            </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                     <label className="text-sm font-medium text-slate-700">Date Purchased</label>
                     <input 
                        type="date"
                        className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        value={formData.datePurchased || ''}
                        onChange={e => handleChange('datePurchased', e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                     <label className="text-sm font-medium text-slate-700">Face Value ($)</label>
                     <input 
                        type="number"
                        step="0.01"
                        placeholder="e.g. 0.25"
                        className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        value={formData.faceValueUSD || ''}
                        onChange={e => handleChange('faceValueUSD', parseFloat(e.target.value))}
                    />
                </div>
             </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Image URL</label>
                <input 
                    type="text" 
                    placeholder="https://example.com/my-coin.jpg"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    value={formData.imageUrl || ''}
                    onChange={e => handleChange('imageUrl', e.target.value)}
                />
                <p className="text-xs text-slate-500">Paste a link to an image of your coin (hosted on Imgur, Google Photos, etc.)</p>
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Description / Notes</label>
                <textarea 
                    rows={3}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
                    value={formData.description || ''}
                    onChange={e => handleChange('description', e.target.value)}
                />
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                <button 
                    type="button" 
                    onClick={onClose} 
                    className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 font-medium rounded-lg transition-colors"
                >
                    Cancel
                </button>
                <button 
                    type="submit" 
                    className="px-5 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 flex items-center gap-2 shadow-sm transition-all hover:shadow-md"
                >
                    <Save className="w-4 h-4" /> 
                    Save Changes
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};