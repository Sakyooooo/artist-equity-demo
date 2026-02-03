
import React from 'react';
import { X, Wallet, TrendingUp, Music, ArrowRight, PieChart } from 'lucide-react';
import { Portfolio, Artist, Holding, MarketState } from '../types';
import { artists } from '../data/artists';

interface PortfolioDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  portfolio: Portfolio;
  market: MarketState;
}

const PortfolioDashboard: React.FC<PortfolioDashboardProps> = ({ isOpen, onClose, portfolio, market }) => {
  if (!isOpen) return null;

  const calculateTotalValuation = () => {
    let total = 0;
    (Object.entries(portfolio.holdings) as [string, Holding][]).forEach(([id, holding]) => {
      const state = market.artists[id];
      if (state) {
        const currentPrice = state.prices[state.prices.length - 1].price;
        total += holding.shares * currentPrice;
      }
    });
    return total;
  };

  const totalValuation = calculateTotalValuation();
  const totalAssets = portfolio.balance + totalValuation;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <PieChart className="text-blue-600" size={24} />
            My Dashboard
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-6 space-y-8">
          <div className="bg-slate-900 rounded-3xl p-6 text-white overflow-hidden relative">
            <div className="relative z-10">
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Total Assets</p>
              <h3 className="text-4xl font-black mb-6">¥{totalAssets.toLocaleString(undefined, { maximumFractionDigits: 0 })}</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/10 p-3 rounded-2xl">
                  <p className="text-slate-400 text-[10px] font-bold uppercase mb-1">Cash Balance</p>
                  <p className="text-lg font-bold">¥{portfolio.balance.toLocaleString()}</p>
                </div>
                <div className="bg-white/10 p-3 rounded-2xl">
                  <p className="text-slate-400 text-[10px] font-bold uppercase mb-1">Stock Value</p>
                  <p className="text-lg font-bold">¥{totalValuation.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                </div>
              </div>
            </div>
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <TrendingUp size={120} />
            </div>
          </div>

          <div>
            <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Your Investments</h4>
            <div className="space-y-3">
              {(Object.entries(portfolio.holdings) as [string, Holding][]).filter(([_, h]) => h.shares > 0).length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-slate-100 rounded-3xl">
                  <Music className="mx-auto text-slate-200 mb-3" size={40} />
                  <p className="text-slate-400 text-sm font-medium">No investments yet</p>
                </div>
              ) : (
                (Object.entries(portfolio.holdings) as [string, Holding][]).map(([id, holding]) => {
                  const artist = artists.find(a => a.id === id);
                  const state = market.artists[id];
                  if (!artist || holding.shares <= 0) return null;
                  const currentPrice = state.prices[state.prices.length - 1].price;
                  const valuation = holding.shares * currentPrice;
                  const pnl = valuation - (holding.shares * holding.avgPrice);
                  const isUp = pnl >= 0;

                  return (
                    <div key={id} className="group bg-white border border-slate-100 p-4 rounded-2xl hover:border-blue-200 hover:shadow-md transition-all">
                      <div className="flex items-center gap-3 mb-3">
                        <img src={artist.image} alt={artist.name} className="w-10 h-10 rounded-xl object-cover" />
                        <div className="flex-grow">
                          <h5 className="font-bold text-slate-900">{artist.name}</h5>
                          <p className="text-[10px] text-slate-400 font-bold uppercase">{artist.genre}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-black text-slate-900">¥{valuation.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                          <p className={`text-[10px] font-bold ${isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {isUp ? '+' : ''}{pnl.toFixed(0)} ({((pnl / (holding.shares * holding.avgPrice)) * 100).toFixed(1)}%)
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50">
          <button disabled className="w-full py-4 bg-slate-200 text-slate-400 rounded-2xl font-black cursor-not-allowed">
            Simulation Demo Mode
          </button>
        </div>
      </div>
    </div>
  );
};

export default PortfolioDashboard;
