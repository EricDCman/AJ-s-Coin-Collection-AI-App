import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { CoinTable } from './components/CoinTable';
import { AddCoinPage } from './components/ImportPanel';
import { StatsCard } from './components/StatsCard';
import { AiAssistant } from './components/AiAssistant';
import { EditCoinModal } from './components/EditCoinModal';
import { CoinDetailModal } from './components/CoinDetailModal';
import { AppView, Coin } from './types';
import { Coins, TrendingUp, DollarSign, Wallet, PiggyBank, Sparkles } from 'lucide-react';
import { estimateCoinValue } from './services/geminiService';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// Dummy initial data to show UI before import
const INITIAL_COINS: Coin[] = [
  {
    id: 'demo-1',
    year: '1922',
    country: 'United States',
    denomination: 'Peace Dollar',
    mintMark: 'D',
    condition: 'EF-40',
    quantity: 1,
    dateAdded: new Date().toISOString(),
    purchaseCost: 25.00,
    datePurchased: '2020-05-12',
    currency: 'USD'
  }
];

const STORAGE_KEY = 'numisma-coins-data';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  
  // Initialize state from LocalStorage if available
  const [coins, setCoins] = useState<Coin[]>(() => {
    try {
      const savedData = localStorage.getItem(STORAGE_KEY);
      return savedData ? JSON.parse(savedData) : INITIAL_COINS;
    } catch (error) {
      console.error("Failed to load coins from storage:", error);
      return INITIAL_COINS;
    }
  });

  const [isEstimating, setIsEstimating] = useState<Record<string, boolean>>({});
  const [editingCoin, setEditingCoin] = useState<Coin | null>(null);
  const [viewingCoin, setViewingCoin] = useState<Coin | null>(null);

  // Save to LocalStorage whenever coins change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(coins));
  }, [coins]);

  // Calculations for dashboard
  const totalCoins = coins.length;
  const totalValueMin = coins.reduce((acc, coin) => acc + (coin.estimatedValueMin || 0), 0);
  const totalValueMax = coins.reduce((acc, coin) => acc + (coin.estimatedValueMax || 0), 0);
  const totalCost = coins.reduce((acc, coin) => acc + (coin.purchaseCost || 0), 0);
  const pendingValuations = coins.filter(c => !c.estimatedValueMax).length;
  
  // Profit calculation
  const totalProfit = totalValueMax - totalCost;
  const profitPercentage = totalCost > 0 ? ((totalProfit / totalCost) * 100).toFixed(1) : '0';

  // Get unique countries for autocomplete
  const uniqueCountries = Array.from(new Set(coins.map(c => c.country))).sort();

  // Chart data: Value distribution by Country (Top 5)
  const countryData = Object.entries(coins.reduce((acc, coin) => {
    const val = coin.estimatedValueMax || 0;
    acc[coin.country] = (acc[coin.country] || 0) + val;
    return acc;
  }, {} as Record<string, number>))
  .map(([name, value]) => ({ name, value: Number(value) }))
  .sort((a, b) => b.value - a.value)
  .slice(0, 5);

  const handleImport = (newCoins: Coin[]) => {
    setCoins(prev => [...prev, ...newCoins]);
  };

  const handleDelete = (id: string) => {
      setCoins(prev => prev.filter(c => c.id !== id));
  };

  const handleBulkDelete = (ids: string[]) => {
    if (ids.length === 0) return;
    
    // Simplified confirmation text to be robust
    if (window.confirm(`Delete ${ids.length} selected coins?`)) {
      setCoins(prev => prev.filter(c => !ids.includes(c.id)));
    }
  };

  const handleClearCollection = () => {
    if (window.confirm("Are you sure you want to delete your ENTIRE collection? This action cannot be undone.")) {
      setCoins([]);
    }
  };

  const handleEditCoin = (coin: Coin) => {
    setEditingCoin(coin);
  };

  const handleViewDetails = (coin: Coin) => {
    setViewingCoin(coin);
  };

  const handleUpdateCoin = (updatedCoin: Coin) => {
    setCoins(prev => prev.map(c => c.id === updatedCoin.id ? updatedCoin : c));
    setEditingCoin(null);
    // If we are currently viewing this coin, update it too
    if (viewingCoin && viewingCoin.id === updatedCoin.id) {
        setViewingCoin(updatedCoin);
    }
  };

  const handleEstimateValue = async (coin: Coin) => {
    setIsEstimating(prev => ({ ...prev, [coin.id]: true }));
    try {
      const result = await estimateCoinValue(coin);
      
      setCoins(prevCoins => prevCoins.map(c => {
        if (c.id === coin.id) {
          return {
            ...c,
            estimatedValueMin: result.min,
            estimatedValueMax: result.max,
            faceValueUSD: result.faceValue,
            valuationNotes: result.notes,
            sources: result.sources,
            valuationDate: new Date().toISOString()
          };
        }
        return c;
      }));
    } catch (error) {
      console.error("Valuation failed", error);
    } finally {
      setIsEstimating(prev => ({ ...prev, [coin.id]: false }));
    }
  };

  const handleEstimateAll = async () => {
    const pendingCoins = coins.filter(c => !c.estimatedValueMax);
    if (pendingCoins.length === 0) return;

    if (pendingCoins.length > 5 && !window.confirm(`This will estimate values for ${pendingCoins.length} coins. This may take a moment. Continue?`)) {
      return;
    }

    // Process sequentially to avoid rate limits
    for (const coin of pendingCoins) {
        // We await each estimation to ensure sequential processing
        await handleEstimateValue(coin);
        // Small delay between requests to be gentle on the API
        await new Promise(resolve => setTimeout(resolve, 500));
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
                    <p className="text-slate-500">Welcome back to your numismatic portfolio.</p>
                </div>
                <div className="text-right">
                    <p className="text-sm font-medium text-slate-500">Total Est. Value</p>
                    <p className="text-3xl font-bold text-emerald-600">
                        ${totalValueMax.toLocaleString()}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard 
                title="Total Coins" 
                value={totalCoins} 
                icon={Coins} 
                trend="+12%" 
                trendUp={true} 
              />
              <StatsCard 
                title="Total Investment" 
                value={`$${totalCost.toLocaleString()}`} 
                icon={Wallet} 
              />
              <StatsCard 
                title="Unrealized Profit" 
                value={`$${totalProfit.toLocaleString()}`} 
                icon={PiggyBank}
                trend={`${profitPercentage}% Return`}
                trendUp={totalProfit >= 0}
              />
              <StatsCard 
                title="Pending Valuations" 
                value={pendingValuations} 
                icon={TrendingUp}
                trend={pendingValuations > 0 ? "Action Needed" : "All Set"}
                trendUp={pendingValuations === 0}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content Area - Left Column */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Collection Intelligence AI */}
                    <AiAssistant coins={coins} />

                    {/* Chart Section */}
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <h3 className="text-lg font-bold text-slate-800 mb-6">Portfolio Value by Country</h3>
                        <div className="h-64 w-full min-w-0">
                            {countryData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                                    <BarChart data={countryData}>
                                        <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                                        <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                                        <Tooltip 
                                            cursor={{fill: '#f1f5f9'}}
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        />
                                        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                            {countryData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899'][index % 5]} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-slate-400">
                                    No valuation data available yet.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="lg:col-span-1">
                    {/* Recent Activity / Valuation Queue */}
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-full">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-slate-800">Pending Valuations</h3>
                            {pendingValuations > 0 && (
                                <button 
                                    onClick={handleEstimateAll}
                                    disabled={Object.values(isEstimating).some(v => v)}
                                    className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Sparkles className="w-3 h-3" />
                                    Estimate All
                                </button>
                            )}
                        </div>
                        <div className="space-y-3">
                            {coins.filter(c => !c.estimatedValueMax).slice(0, 8).map(coin => (
                                <div key={coin.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                    <div>
                                        <p className="font-medium text-slate-900 text-sm">{coin.year} {coin.denomination}</p>
                                        <p className="text-xs text-slate-500">{coin.country}</p>
                                    </div>
                                    <button 
                                        onClick={() => handleEstimateValue(coin)}
                                        disabled={isEstimating[coin.id]}
                                        className="text-xs bg-white border border-blue-200 text-blue-600 px-3 py-1 rounded hover:bg-blue-50 transition-colors"
                                    >
                                        {isEstimating[coin.id] ? 'Thinking...' : 'Estimate'}
                                    </button>
                                </div>
                            ))}
                            {coins.filter(c => !c.estimatedValueMax).length === 0 && (
                                <div className="text-center py-8 text-slate-400 text-sm">
                                    All coins evaluated!
                                </div>
                            )}
                            {coins.filter(c => !c.estimatedValueMax).length > 8 && (
                                <div className="text-center pt-2 text-xs text-slate-500">
                                    + {coins.filter(c => !c.estimatedValueMax).length - 8} more
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
          </div>
        );
      case AppView.COLLECTION:
        return (
          <CoinTable 
            coins={coins} 
            onEstimateValue={handleEstimateValue} 
            onDeleteCoin={handleDelete}
            onEditCoin={handleEditCoin}
            onBulkDelete={handleBulkDelete}
            onClearCollection={handleClearCollection}
            onEstimateAll={handleEstimateAll}
            onViewDetails={handleViewDetails}
            isEstimating={isEstimating}
          />
        );
      case AppView.ADD_COINS:
        return <AddCoinPage onImport={handleImport} existingCountries={uniqueCountries} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar currentView={currentView} onChangeView={setCurrentView} />
      <main className="ml-64 flex-1 p-8">
        {renderContent()}
      </main>
      
      {editingCoin && (
        <EditCoinModal 
            coin={editingCoin} 
            onClose={() => setEditingCoin(null)} 
            onSave={handleUpdateCoin} 
        />
      )}

      {viewingCoin && (
        <CoinDetailModal
          coin={viewingCoin}
          onClose={() => setViewingCoin(null)}
          onUpdate={handleUpdateCoin}
        />
      )}
    </div>
  );
};

export default App;