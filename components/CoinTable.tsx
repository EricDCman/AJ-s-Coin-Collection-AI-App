
import React, { useState, useEffect } from 'react';
import { Coin, SortConfig } from '../types';
import { ChevronUp, ChevronDown, Search, ExternalLink, RefreshCw, Trash2, X, Pencil, Sparkles, BookOpen, Layers, Award, AlertTriangle } from 'lucide-react';
import { VarietyDiscoveryModal } from './VarietyDiscoveryModal';

interface CoinTableProps {
  coins: Coin[];
  onEstimateValue: (coin: Coin) => void;
  onDeleteCoin: (id: string) => void;
  onEditCoin: (coin: Coin) => void;
  onBulkDelete: (ids: string[]) => void;
  onClearCollection: () => void;
  onEstimateAll: () => void;
  onViewDetails: (coin: Coin) => void;
  onAddToSet: (selectedIds: string[]) => void;
  isEstimating: Record<string, boolean>;
}

export const CoinTable: React.FC<CoinTableProps> = ({ 
    coins, 
    onEstimateValue, 
    onDeleteCoin, 
    onEditCoin, 
    onBulkDelete, 
    onClearCollection, 
    onEstimateAll, 
    onViewDetails, 
    onAddToSet,
    isEstimating 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'dateAdded', direction: 'desc' });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  const [varietyCoin, setVarietyCoin] = useState<Coin | null>(null);

  useEffect(() => {
    const validIds = new Set(coins.map(c => c.id));
    setSelectedIds(prev => {
      const next = new Set<string>();
      prev.forEach(id => {
        if (validIds.has(id)) next.add(id);
      });
      return next.size === prev.size ? prev : next;
    });
  }, [coins]);

  const handleSort = (key: keyof Coin | 'grade') => {
    setSortConfig(current => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const filteredCoins = coins.filter(coin => 
    coin.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
    coin.denomination.toLowerCase().includes(searchTerm.toLowerCase()) ||
    coin.year.includes(searchTerm) ||
    (coin.series && coin.series.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (coin.theme && coin.theme.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (coin.setName && coin.setName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (coin.design && coin.design.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const sortedCoins = [...filteredCoins].sort((a, b) => {
    if (sortConfig.key === 'grade') {
        const getGradeString = (c: Coin) => c.certification ? `${c.certification.service} ${c.certification.grade}` : '';
        const aVal = getGradeString(a);
        const bVal = getGradeString(b);
        return sortConfig.direction === 'asc' ? aVal.localeCompare(aVal) : bVal.localeCompare(aVal);
    }

    const aVal = a[sortConfig.key as keyof Coin];
    const bVal = b[sortConfig.key as keyof Coin];
    
    if (aVal === bVal) return 0;
    if (aVal === undefined) return 1;
    if (bVal === undefined) return -1;
    
    if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
    }
    
    const comparison = String(aVal) < String(bVal) ? -1 : 1;
    return sortConfig.direction === 'asc' ? comparison : -comparison;
  });

  const getSortIcon = (key: keyof Coin | 'grade') => {
    if (sortConfig.key !== key) return <div className="w-4 h-4 opacity-0" />;
    return sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />;
  };

  const allSelected = filteredCoins.length > 0 && filteredCoins.every(c => selectedIds.has(c.id));

  const handleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      const newSelected = new Set(selectedIds);
      filteredCoins.forEach(c => newSelected.add(c.id));
      setSelectedIds(newSelected);
    }
  };

  const handleSelectRow = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleExecuteBulkDelete = () => {
    const idsToDelete = Array.from(selectedIds);
    if (idsToDelete.length === 0) return;
    onBulkDelete(idsToDelete);
  };

  const handleExecuteAddToSet = () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    onAddToSet(ids);
  };

  const handleConfirmVariety = async (updatedCoin: Coin) => {
      await onEstimateValue(updatedCoin);
      setVarietyCoin(null);
  };

  const handleDismissVariety = (updatedCoin: Coin) => {
      onEditCoin(updatedCoin); 
      setVarietyCoin(null);
  };

  const pendingCount = coins.filter(c => c.estimatedValueMax === undefined).length;
  const isActionDisabled = Object.values(isEstimating).some(v => v);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full relative">
      
      {varietyCoin && (
          <VarietyDiscoveryModal 
            coin={varietyCoin}
            onClose={() => setVarietyCoin(null)}
            onConfirmVariety={handleConfirmVariety}
            onDismissVariety={handleDismissVariety}
          />
      )}

      <div className={`p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-4 justify-between items-center transition-colors ${selectedIds.size > 0 ? 'bg-blue-50' : 'bg-slate-50/50'}`}>
        {selectedIds.size > 0 ? (
          <div className="flex items-center justify-between w-full animate-in fade-in duration-200">
            <div className="flex items-center gap-4">
              <span className="font-semibold text-blue-900">{selectedIds.size} selected</span>
              <button onClick={() => setSelectedIds(new Set())} className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
                <X className="w-4 h-4" /> Clear
              </button>
            </div>
            <div className="flex gap-2">
                <button onClick={handleExecuteAddToSet} disabled={isActionDisabled} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm text-sm font-medium disabled:opacity-50">
                    <Layers className="w-4 h-4" /> Add to Set
                </button>
                <button onClick={handleExecuteBulkDelete} disabled={isActionDisabled} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-sm text-sm font-medium disabled:opacity-50">
                    <Trash2 className="w-4 h-4" /> Delete
                </button>
            </div>
          </div>
        ) : (
          <>
            <h2 className="text-lg font-bold text-slate-800 whitespace-nowrap hidden sm:block">Collection ({coins.length})</h2>
            <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search coins, sets, themes..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    />
                </div>
                {pendingCount > 0 && (
                    <button onClick={onEstimateAll} disabled={isActionDisabled} className="flex items-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors shadow-sm disabled:opacity-50">
                        <Sparkles className="w-4 h-4" />
                        <span className="hidden lg:inline text-sm font-medium">Estimate Pending ({pendingCount})</span>
                    </button>
                )}
            </div>
          </>
        )}
      </div>

      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200 sticky top-0 z-10">
            <tr>
              <th className="px-6 py-4 w-12 cursor-pointer select-none" onClick={handleSelectAll}>
                <div className="flex items-center justify-center">
                    <input type="checkbox" checked={allSelected} readOnly className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4" />
                </div>
              </th>
              {[
                { label: 'Year', key: 'year' },
                { label: 'Country', key: 'country' },
                { label: 'Denomination', key: 'denomination' },
                { label: 'Formal Series', key: 'series' },
                { label: 'Theme / Subject', key: 'theme' },
                { label: 'Design Detail', key: 'design' },
                { label: 'Set', key: 'setName' },
                { label: 'Grade', key: 'grade' },
                { label: 'Qty', key: 'quantity' },
                { label: 'Cost', key: 'purchaseCost' },
                { label: 'Value (USD)', key: 'estimatedValueMax' },
                { label: 'Actions', key: 'id' },
              ].map((col) => (
                <th key={col.key} onClick={() => col.key !== 'id' && handleSort(col.key as keyof Coin | 'grade')} className={`px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors whitespace-nowrap`}>
                  <div className="flex items-center gap-2">
                    {col.label}
                    {col.key !== 'id' && getSortIcon(col.key as keyof Coin | 'grade')}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sortedCoins.length === 0 ? (
              <tr><td colSpan={14} className="px-6 py-12 text-center text-slate-400">No coins found.</td></tr>
            ) : (
              sortedCoins.map((coin) => (
                <tr key={coin.id} className={`transition-colors group ${selectedIds.has(coin.id) ? 'bg-blue-50/50' : 'hover:bg-blue-50/30'}`}>
                  <td className="px-6 py-4 cursor-pointer" onClick={() => handleSelectRow(coin.id)}>
                    <div className="flex items-center justify-center">
                        <input type="checkbox" checked={selectedIds.has(coin.id)} readOnly className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4" />
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900">{coin.year} {coin.mintMark && `(${coin.mintMark})`}</td>
                  <td className="px-6 py-4 text-slate-700">{coin.country}</td>
                  <td className="px-6 py-4 text-slate-700">{coin.denomination}</td>
                  <td className="px-6 py-4 text-slate-900 font-semibold">{coin.series || '-'}</td>
                  <td className="px-6 py-4 text-indigo-700 font-medium">{coin.theme || '-'}</td>
                  <td className="px-6 py-4 text-slate-600 italic text-xs">{coin.design || '-'}</td>
                  <td className="px-6 py-4">
                      {coin.setName ? <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">{coin.setName}</span> : '-'}
                  </td>
                  <td className="px-6 py-4">
                    {coin.certification ? <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap"><Award className="w-3 h-3" /> {coin.certification.service} {coin.certification.grade}</span> : <span className="text-slate-400 text-xs">{coin.condition}</span>}
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900 text-center">{coin.quantity}</td>
                  <td className="px-6 py-4 font-mono text-slate-600">{coin.purchaseCost ? `$${coin.purchaseCost.toFixed(2)}` : '-'}</td>
                  <td className="px-6 py-4">
                    {coin.estimatedValueMax !== undefined ? <div className="flex flex-col"><span className="font-bold text-emerald-600">${coin.estimatedValueMin?.toLocaleString()} - ${coin.estimatedValueMax?.toLocaleString()}</span></div> : <span className="text-slate-400 text-xs italic">Pending</span>}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                        <button onClick={() => onViewDetails(coin)} className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg"><BookOpen className="w-4 h-4" /></button>
                        <button onClick={() => onEstimateValue(coin)} disabled={isActionDisabled} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg"><RefreshCw className={`w-4 h-4 ${isEstimating[coin.id] ? 'animate-spin' : ''}`} /></button>
                        <button onClick={() => onEditCoin(coin)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg"><Pencil className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
