import React, { useState, useEffect } from 'react';
import { Coin, SortConfig } from '../types';
import { ChevronUp, ChevronDown, Search, ExternalLink, RefreshCw, Trash2, X, Pencil, Sparkles, BookOpen } from 'lucide-react';

interface CoinTableProps {
  coins: Coin[];
  onEstimateValue: (coin: Coin) => void;
  onDeleteCoin: (id: string) => void;
  onEditCoin: (coin: Coin) => void;
  onBulkDelete: (ids: string[]) => void;
  onClearCollection: () => void;
  onEstimateAll: () => void;
  onViewDetails: (coin: Coin) => void;
  isEstimating: Record<string, boolean>;
}

export const CoinTable: React.FC<CoinTableProps> = ({ coins, onEstimateValue, onDeleteCoin, onEditCoin, onBulkDelete, onClearCollection, onEstimateAll, onViewDetails, isEstimating }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'dateAdded', direction: 'desc' });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Reset selection if collection is completely emptied
  useEffect(() => {
    if (coins.length === 0) {
      setSelectedIds(new Set());
    }
  }, [coins.length]);

  const handleSort = (key: keyof Coin) => {
    setSortConfig(current => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const filteredCoins = coins.filter(coin => 
    coin.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
    coin.denomination.toLowerCase().includes(searchTerm.toLowerCase()) ||
    coin.year.includes(searchTerm) ||
    (coin.series && coin.series.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const sortedCoins = [...filteredCoins].sort((a, b) => {
    const aVal = a[sortConfig.key];
    const bVal = b[sortConfig.key];
    
    if (aVal === bVal) return 0;
    if (aVal === undefined) return 1;
    if (bVal === undefined) return -1;
    
    const comparison = aVal < bVal ? -1 : 1;
    return sortConfig.direction === 'asc' ? comparison : -comparison;
  });

  const getSortIcon = (key: keyof Coin) => {
    if (sortConfig.key !== key) return <div className="w-4 h-4 opacity-0" />;
    return sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />;
  };

  // Improved Select All logic: Check if all *filtered* coins are in the selection set
  const allSelected = filteredCoins.length > 0 && filteredCoins.every(c => selectedIds.has(c.id));

  const handleSelectAll = () => {
    if (allSelected) {
      // If all are selected, clear selection (or remove current view from selection)
      // For simplicity in this app, we clear all
      setSelectedIds(new Set());
    } else {
      // Select all visible coins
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
    setSelectedIds(new Set());
  };

  const pendingCount = coins.filter(c => !c.estimatedValueMax).length;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
      {/* Table Header Controls */}
      <div className={`p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-4 justify-between items-center transition-colors ${selectedIds.size > 0 ? 'bg-blue-50' : 'bg-slate-50/50'}`}>
        {selectedIds.size > 0 ? (
          <div className="flex items-center justify-between w-full animate-in fade-in duration-200">
            <div className="flex items-center gap-4">
              <span className="font-semibold text-blue-900">{selectedIds.size} selected</span>
              <button 
                onClick={() => setSelectedIds(new Set())}
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                <X className="w-4 h-4" /> Clear
              </button>
            </div>
            <button
              onClick={handleExecuteBulkDelete}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-sm text-sm font-medium"
            >
              <Trash2 className="w-4 h-4" />
              Delete Selected
            </button>
          </div>
        ) : (
          <>
            <h2 className="text-lg font-bold text-slate-800 whitespace-nowrap hidden sm:block">Collection ({coins.length})</h2>
            <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search coins..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    />
                </div>
                {pendingCount > 0 && (
                    <button
                        onClick={onEstimateAll}
                        disabled={Object.values(isEstimating).some(v => v)}
                        className="flex items-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors shadow-sm disabled:opacity-50"
                        title="Estimate value for all pending coins"
                    >
                        <Sparkles className="w-4 h-4" />
                        <span className="hidden lg:inline text-sm font-medium">Estimate Pending ({pendingCount})</span>
                    </button>
                )}
                {coins.length > 0 && (
                    <button
                        onClick={onClearCollection}
                        className="flex items-center gap-2 px-3 py-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-slate-200 hover:border-red-200"
                        title="Delete Entire Collection"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                )}
            </div>
          </>
        )}
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200 sticky top-0 z-10">
            <tr>
              <th className="px-6 py-4 w-12 cursor-pointer" onClick={handleSelectAll}>
                <input 
                  type="checkbox"
                  checked={allSelected}
                  onChange={handleSelectAll}
                  onClick={(e) => e.stopPropagation()}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                />
              </th>
              {[
                { label: 'Year', key: 'year' },
                { label: 'Country', key: 'country' },
                { label: 'Denomination', key: 'denomination' },
                { label: 'Name/Type', key: 'series' },
                { label: 'Metal', key: 'metalContent' },
                { label: 'Condition', key: 'condition' },
                { label: 'Cost', key: 'purchaseCost' },
                { label: 'Value (USD)', key: 'estimatedValueMax' },
                { label: 'Actions', key: 'id' },
              ].map((col) => (
                <th 
                  key={col.key}
                  onClick={() => col.key !== 'id' && handleSort(col.key as keyof Coin)}
                  className={`px-6 py-4 cursor-pointer hover:bg-slate-100 transition-colors whitespace-nowrap ${col.key === 'id' ? 'cursor-default' : ''}`}
                >
                  <div className="flex items-center gap-2">
                    {col.label}
                    {col.key !== 'id' && getSortIcon(col.key as keyof Coin)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sortedCoins.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-6 py-12 text-center text-slate-400">
                  <p>No coins found matching your search.</p>
                </td>
              </tr>
            ) : (
              sortedCoins.map((coin) => (
                <tr 
                  key={coin.id} 
                  className={`transition-colors group ${selectedIds.has(coin.id) ? 'bg-blue-50/50' : 'hover:bg-blue-50/30'}`}
                >
                  <td className="px-6 py-4 cursor-pointer" onClick={() => handleSelectRow(coin.id)}>
                    <input 
                      type="checkbox"
                      checked={selectedIds.has(coin.id)}
                      onChange={() => handleSelectRow(coin.id)}
                      onClick={(e) => e.stopPropagation()}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                    />
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900">{coin.year} {coin.mintMark && `(${coin.mintMark})`}</td>
                  <td className="px-6 py-4 text-slate-700">{coin.country}</td>
                  <td className="px-6 py-4 text-slate-700">{coin.denomination}</td>
                  <td className="px-6 py-4 text-slate-700">{coin.series || '-'}</td>
                  <td className="px-6 py-4 text-slate-500">{coin.metalContent || '-'}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200">
                      {coin.condition}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-600">
                    {coin.purchaseCost ? `$${coin.purchaseCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : '-'}
                  </td>
                  <td className="px-6 py-4">
                    {coin.estimatedValueMax ? (
                      <div className="flex flex-col">
                        <span className="font-bold text-emerald-600" title="Collector Market Value">
                          ${coin.estimatedValueMin?.toLocaleString()} - ${coin.estimatedValueMax?.toLocaleString()}
                        </span>
                        {coin.faceValueUSD !== undefined && coin.faceValueUSD > 0 && (
                            <span className="text-xs text-slate-500 font-medium mt-0.5" title="Exchange Rate Face Value">
                                Face: ${coin.faceValueUSD.toFixed(2)}
                            </span>
                        )}
                        {coin.sources && coin.sources.length > 0 && (
                          <div className="flex gap-2 mt-1">
                             <span className="text-xs text-slate-400">Sources:</span>
                             {coin.sources.slice(0, 2).map((s, idx) => (
                                <a 
                                    key={idx} 
                                    href={s.uri} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="text-xs text-blue-500 hover:underline flex items-center gap-0.5"
                                    title={s.title}
                                >
                                    <ExternalLink className="w-3 h-3" />
                                </a>
                             ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400 text-xs italic">Pending valuation</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                        <button 
                          onClick={() => onViewDetails(coin)}
                          className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
                          title="View Insights & Report"
                        >
                          <BookOpen className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => onEstimateValue(coin)}
                          disabled={isEstimating[coin.id]}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors disabled:opacity-50"
                          title="Get AI Estimate"
                        >
                          <RefreshCw className={`w-4 h-4 ${isEstimating[coin.id] ? 'animate-spin' : ''}`} />
                        </button>
                        <button 
                          onClick={() => onEditCoin(coin)}
                          className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Edit Coin"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => onDeleteCoin(coin.id)}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                          title="Delete Coin"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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