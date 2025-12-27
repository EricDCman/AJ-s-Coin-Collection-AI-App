
import React, { useState, useEffect } from 'react';
import { Coin } from '../types';
import { X, Save, PenTool, Image as ImageIcon, Award, DollarSign, Tag, Calendar, ShieldCheck, ClipboardList } from 'lucide-react';
import { compressImage } from '../utils/imageUtils';

interface EditCoinModalProps {
  coin: Coin;
  onClose: () => void;
  onSave: (coin: Coin) => void;
}

export const EditCoinModal: React.FC<EditCoinModalProps> = ({ coin, onClose, onSave }) => {
  const [formData, setFormData] = useState<Coin>(coin);
  const [certService, setCertService] = useState(coin.certification?.service || '');
  const [certSerial, setCertSerial] = useState(coin.certification?.serialNumber || '');
  const [certGrade, setCertGrade] = useState(coin.certification?.grade || '');

  useEffect(() => {
    setFormData(coin);
    setCertService(coin.certification?.service || '');
    setCertSerial(coin.certification?.serialNumber || '');
    setCertGrade(coin.certification?.grade || '');
  }, [coin]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedCertification = (certService || certSerial || certGrade) ? {
        service: certService,
        serialNumber: certSerial,
        grade: certGrade
    } : undefined;

    onSave({
        ...formData,
        certification: updatedCertification
    });
  };

  const handleChange = (field: keyof Coin, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-hidden">
      <div className="bg-white rounded-[2rem] max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col custom-scrollbar">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-xl text-blue-600">
                <PenTool className="w-6 h-6" />
            </div>
            <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Edit Coin Record</h2>
                <p className="text-xs text-slate-500 font-medium">Updating data for {coin.year} {coin.denomination}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-400 transition-colors"><X className="w-6 h-6" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 md:p-12 space-y-12">
            {/* Identity */}
            <div className="space-y-6">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b pb-2">Basic Identity</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 uppercase">Year</label>
                        <input className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium" value={formData.year} onChange={e => handleChange('year', e.target.value)} />
                    </div>
                    <div className="md:col-span-2 space-y-1">
                        <label className="text-xs font-bold text-slate-600 uppercase">Denomination</label>
                        <input className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium" value={formData.denomination} onChange={e => handleChange('denomination', e.target.value)} />
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 uppercase">Mint Mark</label>
                        <input className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium" value={formData.mintMark || ''} onChange={e => handleChange('mintMark', e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 uppercase">Country</label>
                        <input className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium" value={formData.country} onChange={e => handleChange('country', e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 uppercase">Qty</label>
                        <input type="number" min="1" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium" value={formData.quantity} onChange={e => handleChange('quantity', parseInt(e.target.value))} />
                    </div>
                </div>
            </div>

            {/* Official Meta */}
            <div className="space-y-6">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b pb-2 flex items-center gap-2">
                    <Tag className="w-4 h-4" /> Official Classification
                </h3>
                <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 uppercase">Formal Series</label>
                        <input className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium" value={formData.series || ''} onChange={e => handleChange('series', e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 uppercase">Theme / Subject</label>
                        <input className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium" value={formData.theme || ''} onChange={e => handleChange('theme', e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 uppercase">Design Detail</label>
                        <input className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium" value={formData.design || ''} onChange={e => handleChange('design', e.target.value)} />
                    </div>
                </div>
            </div>

            {/* Grading */}
            <div className="space-y-6">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b pb-2 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4" /> Certification & Condition
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 uppercase">Condition</label>
                        <input className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium" value={formData.condition} onChange={e => handleChange('condition', e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 uppercase">Grading Service</label>
                        <input className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium" value={certService} onChange={e => setCertService(e.target.value)} placeholder="PCGS, NGC, etc." />
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 uppercase">Serial #</label>
                        <input className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium font-mono" value={certSerial} onChange={e => setCertSerial(e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 uppercase">Certified Grade</label>
                        <input className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium" value={certGrade} onChange={e => setCertGrade(e.target.value)} />
                    </div>
                </div>
            </div>

            {/* Acquisition */}
            <div className="space-y-6">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b pb-2 flex items-center gap-2">
                    <DollarSign className="w-4 h-4" /> Financials
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 uppercase">Purchase Cost ($)</label>
                        <input type="number" step="0.01" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium" value={formData.purchaseCost || 0} onChange={e => handleChange('purchaseCost', parseFloat(e.target.value))} />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 uppercase">Purchased From</label>
                        <input className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium" value={formData.purchasedFrom || ''} onChange={e => handleChange('purchasedFrom', e.target.value)} />
                    </div>
                </div>
            </div>

            {/* Description */}
            <div className="space-y-6">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b pb-2 flex items-center gap-2">
                    <ClipboardList className="w-4 h-4" /> Notes
                </h3>
                <div className="space-y-1">
                    <textarea rows={4} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium resize-none" value={formData.description || ''} onChange={e => handleChange('description', e.target.value)} />
                </div>
            </div>

            <div className="flex justify-end gap-4 pt-4 border-t border-slate-100">
                <button type="button" onClick={onClose} className="px-8 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Cancel</button>
                <button type="submit" className="px-12 py-4 bg-blue-600 text-white font-black rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all flex items-center gap-3">
                    <Save className="w-5 h-5" /> Save Changes
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};
