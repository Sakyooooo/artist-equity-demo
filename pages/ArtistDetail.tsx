
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { artists } from '../data/artists';
import { Portfolio, MarketState, DecisionRecord } from '../types';
import PriceChart from '../components/PriceChart';
import { track } from '../services/trackingService';
import { 
  ArrowLeft, TrendingUp, TrendingDown, Loader2, CheckCircle2, XCircle, 
  Megaphone, Dot, Check, CircleDollarSign, Target, Calendar, BrainCircuit, ArrowRight, Activity, Scale
} from 'lucide-react';

interface ArtistDetailProps {
  portfolio: Portfolio;
  market: MarketState;
  onUpdatePortfolio: (newPortfolio: Portfolio) => void;
}

const REASONS = [
  "ニュースの内容が強力だった (news)",
  "価格トレンドが好調だった (trend)",
  "今後の成長性を感じた (growth)",
  "直感・なんとなく (gut)",
  "周りの動きに合わせた (crowd)"
];

const ArtistDetail: React.FC<ArtistDetailProps> = ({ portfolio, market, onUpdatePortfolio }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const artist = artists.find(a => a.id === id);
  const uid = localStorage.getItem("aequity_user_id") || "unknown";

  if (!artist || !id) {
    return <div className="p-20 text-center">Artist not found</div>;
  }

  const artistMarket = market.artists[id];
  const currentPrice = artistMarket.prices[artistMarket.prices.length - 1].price;
  const currentHolding = portfolio.holdings[id] || { shares: 0, avgPrice: 0 };
  
  const [isReasonModalOpen, setIsReasonModalOpen] = useState(false);
  const [tempDecision, setTempDecision] = useState<Partial<DecisionRecord> | null>(null);
  const [buyAmount, setBuyAmount] = useState(500);
  const [sellAmount, setSellAmount] = useState(500);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isSellConfirmModalOpen, setIsSellConfirmModalOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({ message: '', visible: false });
  
  const decisionStartRef = useRef<number | null>(null);

  useEffect(() => {
    if (decisionStartRef.current === null) {
      decisionStartRef.current = Date.now();
    }
  }, [id]);

  const getDecisionTimeMs = () => decisionStartRef.current ? Date.now() - decisionStartRef.current : 0;

  // 全売却（Exit Position）機能
  const handleExitPosition = () => {
    const maxVal = Math.floor(currentHolding.shares * currentPrice);
    setSellAmount(maxVal);
    track('exit_position_click', { uid, artistId: id });
    // そのままReasonModalを開く
    handleActionClick('SELL', maxVal);
  };

  const handleActionClick = (type: 'BUY' | 'SELL' | 'SKIP', amountOverride?: number) => {
    const amount = amountOverride !== undefined ? amountOverride : (type === 'BUY' ? buyAmount : sellAmount);
    
    // 購入バリデーション
    if (type === 'BUY') {
      if (!Number.isInteger(amount) || amount < 100) {
        alert("100円以上の整数を入力してください。");
        return;
      }
      if (amount > portfolio.balance) {
        alert("残高が不足しています。");
        return;
      }
    }

    setTempDecision({ 
      type, 
      amount: type === 'SKIP' ? 0 : amount, 
      priceAtDecision: currentPrice,
      artistId: id 
    });
    setIsReasonModalOpen(true);
  };

  const handleReasonSelected = (reason: string) => {
    if (!tempDecision) return;
    const dTime = getDecisionTimeMs();
    
    const record: DecisionRecord = {
      ...tempDecision as DecisionRecord,
      id: Math.random().toString(36).substr(2, 9),
      reason,
      decisionTimeMs: dTime,
      dateStr: market.currentDate
    };

    const globalHistory = JSON.parse(localStorage.getItem('aequity_history_global') || '[]');
    localStorage.setItem('aequity_history_global', JSON.stringify([...globalHistory, record]));

    track('decision_reason_selected', { 
      uid,
      reason, 
      type: record.type, 
      artistId: id, 
      price: currentPrice, 
      decision_time_ms: dTime
    });

    setIsReasonModalOpen(false);

    if (record.type === 'BUY') setIsConfirmModalOpen(true);
    else if (record.type === 'SELL') setIsSellConfirmModalOpen(true);
    else handleConfirmSkip(dTime);
  };

  const handleConfirmBuy = () => {
    const dTime = getDecisionTimeMs();
    const amount = tempDecision?.amount || buyAmount;
    const newHoldings = { ...portfolio.holdings };
    const currentH = newHoldings[id] || { shares: 0, avgPrice: 0 };
    const newShares = currentH.shares + (amount / currentPrice);
    const newAvg = ((currentH.shares * currentH.avgPrice) + amount) / newShares;
    
    newHoldings[id] = { shares: newShares, avgPrice: newAvg };

    onUpdatePortfolio({ ...portfolio, balance: portfolio.balance - amount, holdings: newHoldings });
    setIsConfirmModalOpen(false);
    decisionStartRef.current = null;
    
    track('buy_success', { 
      uid,
      artistId: id, 
      amount: amount, 
      price: currentPrice, 
      decision_time_ms: dTime 
    });

    setToast({ message: "購入しました", visible: true });
    setTimeout(() => setToast({ message: '', visible: false }), 2000);
  };

  const handleConfirmSell = () => {
    const dTime = getDecisionTimeMs();
    const amount = tempDecision?.amount || sellAmount;
    const newHoldings = { ...portfolio.holdings };
    const currentH = newHoldings[id];
    
    if (!currentH) return;

    // 全売却判定（金額が評価額に近い場合、または明示的にsharesを0にする）
    const totalValuation = Math.floor(currentH.shares * currentPrice);
    const isExit = amount >= totalValuation;
    
    const sharesToSell = isExit ? currentH.shares : Math.min(amount / currentPrice, currentH.shares);
    const actualSellAmount = isExit ? totalValuation : sharesToSell * currentPrice;
    
    const remainingShares = isExit ? 0 : currentH.shares - sharesToSell;
    
    newHoldings[id] = { 
      shares: remainingShares < 0.0001 ? 0 : remainingShares, 
      avgPrice: remainingShares < 0.0001 ? 0 : currentH.avgPrice 
    };

    onUpdatePortfolio({ ...portfolio, balance: portfolio.balance + actualSellAmount, holdings: newHoldings });
    setIsSellConfirmModalOpen(false);
    decisionStartRef.current = null;

    track('sell_success', { 
      uid,
      artistId: id, 
      amount: actualSellAmount, 
      price: currentPrice, 
      decision_time_ms: dTime,
      is_exit: isExit
    });

    setToast({ message: isExit ? "全ポジションを売却しました" : "売却しました", visible: true });
    setTimeout(() => setToast({ message: '', visible: false }), 2000);
  };

  const handleConfirmSkip = (dTime: number) => {
    setIsConfirmModalOpen(false);
    decisionStartRef.current = null;
    track('skip_success', { 
      uid,
      artistId: id, 
      day: market.currentDay, 
      price: currentPrice, 
      decision_time_ms: dTime 
    });
    navigate('/');
  };

  const artistNews = artistMarket.news[0];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-10">
      {toast.visible && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[300] bg-emerald-600 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          <Check size={18} /> <span className="font-bold">{toast.message}</span>
        </div>
      )}

      {/* Date Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/')} className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-slate-100 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Market Context</p>
            <p className="text-xl font-black text-slate-900">Day {market.currentDay} / 7</p>
          </div>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-slate-900 text-white rounded-2xl">
          <BrainCircuit size={18} className="text-blue-400" />
          <span className="text-xs font-black tracking-tight uppercase">Trading Open</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center gap-6">
            <img src={artist.image} className="w-24 h-24 rounded-3xl object-cover shadow-xl border-4 border-white" />
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tighter">{artist.name}</h1>
              <p className="text-slate-400 font-bold">{artist.genre}</p>
            </div>
          </div>

          <section className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-xl">
             <PriceChart data={artistMarket.prices} color="#3b82f6" />
          </section>

          <section className="space-y-6">
            <h3 className="text-2xl font-black text-slate-900 flex items-center gap-2">
              <Megaphone size={24} className="text-blue-600" /> Market Intelligence
            </h3>
            <div className="space-y-4">
              {artistMarket.news.slice(0, 5).map((n, i) => (
                <div key={i} className="bg-white p-6 rounded-[32px] border border-slate-50 flex gap-6">
                  <div className="text-center shrink-0 w-12">
                    <p className="text-[10px] font-black text-slate-300 uppercase leading-none">{n.dateStr.split('-')[1]}</p>
                    <p className="text-lg font-black text-slate-400 leading-none">{n.dateStr.split('-')[2]}</p>
                  </div>
                  <div>
                    <h4 className="font-black text-slate-900 mb-1">{n.headline}</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">{n.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-8">
          {/* Reason Selection Modal */}
          {isReasonModalOpen && (
            <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
              <div className="bg-white w-full max-w-md rounded-[40px] p-10 shadow-2xl animate-in zoom-in-95">
                <h3 className="text-2xl font-black text-slate-900 mb-2 text-center">Decision Reason</h3>
                <p className="text-slate-400 text-center text-sm font-bold mb-8">この判断の主な理由を一つ選んでください</p>
                <div className="space-y-3">
                  {REASONS.map(r => (
                    <button 
                      key={r}
                      onClick={() => handleReasonSelected(r)}
                      className="w-full text-left p-5 rounded-2xl bg-slate-50 border border-slate-100 hover:border-blue-500 hover:bg-blue-50 font-bold text-slate-700 transition-all flex items-center justify-between group"
                    >
                      {r}
                      <ArrowRight size={16} className="opacity-0 group-hover:opacity-100 transition-all" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Decision Terminal */}
          <section className="bg-white rounded-[40px] p-10 border-4 border-blue-600 shadow-2xl sticky top-24">
            <div className="mb-10 flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-widest text-slate-400">Decision Terminal</span>
              <span className="bg-blue-600 text-white text-[9px] font-black px-2 py-1 rounded-full animate-pulse uppercase">Active</span>
            </div>

            <div className="space-y-10">
              <div className="space-y-6">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-xs font-black text-slate-900 mb-1">{artistNews?.headline}</p>
                  <p className="text-[11px] text-slate-500 leading-relaxed">{artistNews?.description}</p>
                </div>
              </div>

              <div className="pt-8 border-t-2 border-slate-50 space-y-10">
                <div className="space-y-6">
                  <div className="grid grid-cols-3 gap-2">
                    {[100, 500, 1000].map(val => (
                      <button 
                        key={val}
                        onClick={() => setBuyAmount(val)}
                        className={`py-2 rounded-xl text-sm font-black transition-all ${
                          buyAmount === val ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-500'
                        }`}
                      >
                        ¥{val}
                      </button>
                    ))}
                  </div>
                  {/* 購入金額の自由入力 */}
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">¥</span>
                    <input 
                      type="number"
                      value={buyAmount}
                      onChange={(e) => setBuyAmount(parseInt(e.target.value) || 0)}
                      className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="購入金額を入力"
                    />
                  </div>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => handleActionClick('BUY')}
                      className="flex-1 py-5 bg-blue-600 text-white rounded-[24px] font-black shadow-xl active:scale-95 transition-all"
                    >
                      Buy
                    </button>
                    <button 
                      onClick={() => handleActionClick('SKIP')}
                      className="flex-1 py-5 bg-white border-2 border-slate-100 text-slate-400 rounded-[24px] font-black active:scale-95 transition-all"
                    >
                      Skip
                    </button>
                  </div>
                </div>

                {currentHolding.shares > 0 && (
                  <div className="pt-8 border-t border-slate-50 space-y-6">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="grid grid-cols-3 gap-2 col-span-2">
                        {[100, 500, 1000].map(val => (
                          <button 
                            key={val}
                            onClick={() => setSellAmount(val)}
                            className={`py-2 rounded-xl text-sm font-black transition-all ${
                              sellAmount === val ? 'bg-rose-600 text-white' : 'bg-slate-50 text-slate-500'
                            }`}
                          >
                            ¥{val}
                          </button>
                        ))}
                        {/* 全売却ボタン */}
                        <button 
                          onClick={handleExitPosition}
                          className="col-span-3 py-3 bg-slate-900 text-white rounded-xl text-xs font-black hover:bg-slate-800 transition-all"
                        >
                          MAX (全ポジションを売却)
                        </button>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleActionClick('SELL')}
                      className="w-full py-5 bg-rose-600 text-white rounded-[24px] font-black shadow-xl active:scale-95 transition-all"
                    >
                      Sell
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Confirmation Modals */}
      {isConfirmModalOpen && (
        <div className="fixed inset-0 z-[410] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[40px] w-full max-w-sm p-10 shadow-2xl animate-in zoom-in-95">
            <h3 className="text-xl font-black mb-8 text-center">Confirm Purchase</h3>
            <div className="flex justify-between border-b pb-4 mb-8">
              <span className="text-slate-400 text-sm font-bold">Amount</span>
              <span className="text-blue-600 font-black">¥{(tempDecision?.amount || buyAmount).toLocaleString()}</span>
            </div>
            <div className="flex gap-4">
              <button onClick={handleConfirmBuy} className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black active:scale-95 transition-all">Confirm</button>
              <button onClick={() => setIsConfirmModalOpen(false)} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black active:scale-95 transition-all">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {isSellConfirmModalOpen && (
        <div className="fixed inset-0 z-[410] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[40px] w-full max-w-sm p-10 shadow-2xl animate-in zoom-in-95">
            <h3 className="text-xl font-black mb-8 text-center">Confirm Sale</h3>
            <div className="flex justify-between border-b pb-4 mb-8">
              <span className="text-slate-400 text-sm font-bold">Amount</span>
              <span className="text-rose-600 font-black">¥{(tempDecision?.amount || sellAmount).toLocaleString()}</span>
            </div>
            <div className="flex gap-4">
              <button onClick={handleConfirmSell} className="flex-1 py-4 bg-rose-600 text-white rounded-2xl font-black active:scale-95 transition-all">Confirm</button>
              <button onClick={() => setIsSellConfirmModalOpen(false)} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black active:scale-95 transition-all">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ArtistDetail;
