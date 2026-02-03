
import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MarketState, Portfolio, DecisionRecord, Holding } from '../types';
import { artists } from '../data/artists';
import ArtistCard from '../components/ArtistCard';
import { 
  Sparkles, Play, Calendar, CheckCircle2, Trophy, BarChart3, 
  Users, TrendingUp, ArrowRight, BrainCircuit, History, Info, Target, Flag, AlertTriangle, Lightbulb, Clipboard, ExternalLink
} from 'lucide-react';
import { track } from '../services/trackingService';

interface HomeProps {
  market: MarketState;
  portfolio: Portfolio;
  onAdvanceDay: () => Promise<void>;
  startBalance: number;
  goalBalance: number;
}

const STORY_LABELS: Record<number, string> = {
  1: "最初の判断",
  2: "市場の動きが見え始める",
  3: "情報の選び方が試される",
  4: "迷いと修正",
  5: "耐える判断",
  6: "決断の重み",
  7: "結果の日"
};

const Home: React.FC<HomeProps> = ({ market, portfolio, onAdvanceDay, startBalance, goalBalance }) => {
  const [isSimulating, setIsSimulating] = useState(false);
  const [showFinalResults, setShowFinalResults] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [showMissionIntro, setShowMissionIntro] = useState(() => {
    return !localStorage.getItem('aequity_mission_seen');
  });

  const uid = localStorage.getItem("aequity_user_id") || "unknown";

  const currentTotalAssets = useMemo(() => {
    let total = portfolio.balance;
    // Cast Object.entries to properly type holdings as [string, Holding]
    (Object.entries(portfolio.holdings) as [string, Holding][]).forEach(([id, h]) => {
      const state = market.artists[id];
      const price = state.prices[state.prices.length - 1].price;
      total += h.shares * price;
    });
    return total;
  }, [portfolio, market.artists]);

  useEffect(() => {
    if (market.currentDay === 7 && !showFinalResults) {
      handleFinalResults();
    }
  }, [market.currentDay]);

  const handleStartMission = () => {
    setShowMissionIntro(false);
    localStorage.setItem('aequity_mission_seen', 'true');
    track("demo_started", { 
      uid,
      start_balance: startBalance, 
      goal_balance: goalBalance 
    });
  };

  const handleFinalResults = () => {
    const history: DecisionRecord[] = JSON.parse(localStorage.getItem('aequity_history_global') || '[]');
    const isSuccess = currentTotalAssets >= goalBalance;
    const returnPct = ((currentTotalAssets - startBalance) / startBalance) * 100;

    const buyCount = history.filter(h => h.type === 'BUY').length;
    const sellCount = history.filter(h => h.type === 'SELL').length;
    const skipCount = history.filter(h => h.type === 'SKIP').length;
    const avgTime = history.length > 0 ? history.reduce((acc, h) => acc + h.decisionTimeMs, 0) / history.length : 0;

    // Simple style classification
    let investorType = "Balanced Analyst";
    if (buyCount > 4) investorType = "Aggressive Investor";
    else if (sellCount > 3) investorType = "Reactive Trader";
    else if (skipCount > 5) investorType = "Ultra-Conservative";
    else if (history.filter(h => h.reason.includes("news")).length > 3) investorType = "News-driven Fundamentalist";

    track("final_results_shown", {
      uid,
      success: isSuccess,
      start_balance: startBalance,
      goal_balance: goalBalance,
      end_balance: currentTotalAssets,
      return_pct: returnPct,
      buy_count: buyCount,
      sell_count: sellCount,
      skip_count: skipCount,
      avg_decision_time_ms: avgTime,
      investor_type: investorType
    });

    setShowFinalResults(true);
  };

  const copyUid = () => {
    navigator.clipboard.writeText(uid);
    alert("UID copied to clipboard!");
  };

  const handleAdvance = async () => {
    setIsSimulating(true);
    await onAdvanceDay();
    setIsSimulating(false);
  };

  const missionProgressPct = Math.min(100, (currentTotalAssets / goalBalance) * 100);

  // --- Learning Scenarios ---
  const learningScenarios = useMemo(() => {
    if (!showFinalResults) return [];
    const history: DecisionRecord[] = JSON.parse(localStorage.getItem('aequity_history_global') || '[]');
    const scenarios = [];

    const firstSell = history.find(h => h.type === 'SELL');
    if (firstSell) {
      const state = market.artists[firstSell.artistId];
      const finalPrice = state.prices[state.prices.length - 1].price;
      if (finalPrice > firstSell.priceAtDecision) {
        scenarios.push({
          title: "もし売却せずに「耐える判断」を続けていたら",
          description: `${firstSell.dateStr}の売却後、価格は上昇しました。最終日まで持ち続けていれば資産は約 ¥${Math.round((finalPrice - firstSell.priceAtDecision) * (firstSell.amount / firstSell.priceAtDecision)).toLocaleString()} 増えていた可能性があります。`,
        });
      }
    }

    const firstSkip = history.find(h => h.type === 'SKIP');
    if (firstSkip) {
      const state = market.artists[firstSkip.artistId];
      const finalPrice = state.prices[state.prices.length - 1].price;
      if (finalPrice > firstSkip.priceAtDecision * 1.05) {
        scenarios.push({
          title: "もし「初動」のニュースで投資していたら",
          description: `${firstSkip.dateStr}の見送り判断の後、市場は好意的に反応しました。この時に ¥1,000 分投資していれば、利益は約 ¥${Math.round((finalPrice - firstSkip.priceAtDecision) * (1000 / firstSkip.priceAtDecision)).toLocaleString()} 上乗せされていたかもしれません。`,
        });
      }
    }

    if (scenarios.length === 0) {
      scenarios.push({
        title: "情報の質と判断の速さ",
        description: "本シミュレーションでは、ニュース直後の判断が資産形成の 80% 以上の影響力を持っていました。感情ではなく、提示された事実に基づいた一貫したスタイルが長期的な成功の鍵となります。",
      });
    }

    return scenarios.slice(0, 2);
  }, [market.artists, showFinalResults]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-12">
      {/* MVP Start Screen Overlay */}
      {showMissionIntro && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-900 bg-opacity-98 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="bg-white w-full max-w-2xl rounded-[48px] p-10 md:p-14 shadow-2xl space-y-10 text-center relative overflow-hidden">
            <div className="w-20 h-20 bg-blue-600 text-white rounded-[32px] flex items-center justify-center mx-auto mb-6 shadow-2xl">
              <Flag size={40} />
            </div>
            <div className="space-y-4">
              <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Simulation MVP Test</h2>
              <div className="bg-slate-50 p-6 rounded-3xl text-left border border-slate-100 space-y-3">
                <p className="text-slate-600 font-bold leading-relaxed flex gap-2">
                  <Info size={20} className="shrink-0 text-blue-500" />
                  <span>本アプリは教育用シミュレーションです。現実の金銭のやり取りは一切発生しません。</span>
                </p>
                <div className="pt-4 border-t border-slate-200">
                  <p className="text-xs font-black text-slate-400 uppercase mb-4 tracking-widest">Mission Details</p>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase">Initial</p>
                      <p className="text-xl font-black text-slate-900">¥3,000</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-blue-400 uppercase">Goal</p>
                      <p className="text-xl font-black text-blue-600">¥4,500</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase">Time</p>
                      <p className="text-xl font-black text-slate-900">7 Days</p>
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 font-medium">※所要時間：約5分〜8分</p>
              </div>
            </div>
            
            <div className="space-y-6">
              <label className="flex items-center justify-center gap-3 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={agreed} 
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-bold text-slate-600 group-hover:text-slate-900">利用規約および教育目的であることに同意します</span>
              </label>

              <button 
                onClick={handleStartMission}
                disabled={!agreed}
                className={`w-full py-6 rounded-[24px] font-black text-xl shadow-2xl transition-all active:scale-95 ${agreed ? 'bg-slate-900 text-white hover:bg-blue-600' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
              >
                START SIMULATION
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Progress Indicator */}
      <section className="bg-white border-b-4 border-blue-600 rounded-[32px] p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-6 w-full md:w-auto">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center shrink-0">
            <Target size={32} />
          </div>
          <div className="flex-grow min-w-[200px]">
            <div className="flex justify-between items-end mb-2">
              <p className="text-sm font-black text-slate-900">Mission Progress</p>
              <p className="text-xs font-bold text-slate-400">Goal: ¥{goalBalance.toLocaleString()}</p>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-600 transition-all duration-1000" 
                style={{ width: `${missionProgressPct}%` }}
              />
            </div>
          </div>
        </div>
        <div className="flex gap-8 shrink-0">
          <div className="text-center">
            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Status</p>
            <p className="text-xl font-black text-slate-900">Day {market.currentDay} / 7</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Total Assets</p>
            <p className="text-xl font-black text-blue-600">¥{Math.round(currentTotalAssets).toLocaleString()}</p>
          </div>
        </div>
      </section>

      {/* Simulation Control Header */}
      <section className="bg-slate-900 rounded-[40px] p-10 text-white relative overflow-hidden shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="space-y-4 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-500/30">
              <Calendar size={12} /> {market.currentDate}
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter">
              {STORY_LABELS[market.currentDay]}
            </h1>
            <p className="text-slate-400 max-w-md font-medium">市場は常に動いています。ポートフォリオを管理し、次の日へ進みましょう。</p>
          </div>

          <div className="shrink-0">
            <button 
              onClick={handleAdvance}
              disabled={isSimulating || market.currentDay >= 7}
              className={`group relative flex items-center justify-center w-48 h-48 rounded-full border-8 border-slate-800 bg-slate-900 transition-all active:scale-95 ${isSimulating ? 'opacity-50 cursor-not-allowed' : 'hover:border-blue-500/50'}`}
            >
              <div className="flex flex-col items-center">
                {isSimulating ? (
                  <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-2" />
                ) : (
                  <Play size={48} className="text-blue-500 mb-2 fill-blue-500" />
                )}
                <span className="text-xs font-black uppercase tracking-widest">{isSimulating ? 'Updating...' : 'Advance Day'}</span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
              <TrendingUp size={24} className="text-blue-600" /> Active Market
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {artists.map(artist => (
              <ArtistCard 
                key={artist.id} 
                artist={{
                  ...artist,
                  basePrices: market.artists[artist.id].prices.map(p => p.price)
                }} 
              />
            ))}
          </div>
        </div>

        <aside className="space-y-8">
          <section className="space-y-6">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Flag size={16} /> Day {market.currentDay} Story
            </h3>
            <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
               <p className="text-sm font-black text-blue-700 leading-relaxed italic">
                 「{STORY_LABELS[market.currentDay]}」
               </p>
            </div>
            
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <History size={16} /> My Performance
            </h3>
            <div className="space-y-4">
              {/* Cast Object.entries to properly type holdings as [string, Holding] */}
              {(Object.entries(portfolio.holdings) as [string, Holding][]).filter(([_, h]) => h.shares > 0).length === 0 ? (
                <div className="bg-white p-8 rounded-[32px] border border-dashed border-slate-200 text-center">
                  <p className="text-xs text-slate-400 font-bold">保有アーティストなし</p>
                </div>
              ) : (
                /* Cast Object.entries to properly type holdings as [string, Holding] */
                (Object.entries(portfolio.holdings) as [string, Holding][]).map(([id, h]) => {
                  if (h.shares <= 0) return null;
                  const artist = artists.find(a => a.id === id);
                  const state = market.artists[id];
                  const currentPrice = state.prices[state.prices.length - 1].price;
                  const prevPrice = state.prices[state.prices.length - 2]?.price || currentPrice;
                  const delta = currentPrice - prevPrice;
                  const isUp = delta >= 0;

                  return (
                    <div key={id} className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm space-y-4">
                      <div className="flex items-center gap-3">
                        <img src={artist?.image} className="w-10 h-10 rounded-xl object-cover" />
                        <div>
                          <p className="text-sm font-black text-slate-900">{artist?.name}</p>
                        </div>
                      </div>
                      <div className="flex justify-between items-end">
                        <p className={`text-xl font-black ${isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {/* Accessing h.shares on cast type Holding */}
                          {isUp ? '+' : ''}¥{(delta * h.shares).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </aside>
      </div>

      {/* Final Results Screen Overlay */}
      {showFinalResults && (
        <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-slate-900 bg-opacity-95 backdrop-blur-xl animate-in fade-in duration-500 overflow-y-auto">
          <div className="bg-white w-full max-w-3xl rounded-[48px] p-8 md:p-14 shadow-2xl relative overflow-hidden my-8 space-y-12">
            <div className="text-center space-y-6">
              {currentTotalAssets >= goalBalance ? (
                <div className="w-24 h-24 bg-emerald-500 text-white rounded-[32px] flex items-center justify-center mx-auto mb-6 shadow-2xl animate-bounce">
                  <Trophy size={48} />
                </div>
              ) : (
                <div className="w-24 h-24 bg-rose-500 text-white rounded-[32px] flex items-center justify-center mx-auto mb-6 shadow-2xl">
                  <AlertTriangle size={48} />
                </div>
              )}
              <h2 className="text-5xl font-black text-slate-900 tracking-tighter">
                MISSION {currentTotalAssets >= goalBalance ? 'SUCCESS' : 'FAILURE'}
              </h2>
              <p className="text-slate-500 font-bold text-lg">7日間のシミュレーションが完了しました。</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-slate-900 p-10 rounded-[48px] text-white space-y-8">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Final Assets</p>
                  <p className="text-5xl font-black text-blue-400">¥{Math.round(currentTotalAssets).toLocaleString()}</p>
                  <p className="mt-2 text-sm font-bold text-slate-400">
                    Return: <span className={currentTotalAssets >= startBalance ? 'text-emerald-400' : 'text-rose-400'}>
                      {((currentTotalAssets - startBalance) / startBalance * 100).toFixed(1)}%
                    </span>
                  </p>
                </div>
                
                <div className="pt-8 border-t border-slate-800">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Behavior Analysis</p>
                   <div className="space-y-4">
                     <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl">
                       <span className="text-xs font-bold text-slate-400">Style</span>
                       <span className="text-sm font-black text-blue-400">
                         {(() => {
                            const h = JSON.parse(localStorage.getItem('aequity_history_global') || '[]');
                            const buys = h.filter((x:any) => x.type === 'BUY').length;
                            const sells = h.filter((x:any) => x.type === 'SELL').length;
                            if (buys > 4) return "Aggressive";
                            if (sells > 3) return "Reactive";
                            return "Balanced";
                         })()}
                       </span>
                     </div>
                     <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl">
                       <span className="text-xs font-bold text-slate-400">Decision Speed</span>
                       <span className="text-sm font-black text-white">
                         {(JSON.parse(localStorage.getItem('aequity_history_global') || '[]').reduce((acc:number, h:any) => acc + h.decisionTimeMs, 0) / (JSON.parse(localStorage.getItem('aequity_history_global') || '[]').length || 1) / 1000).toFixed(1)}s
                       </span>
                     </div>
                   </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-blue-50 p-8 rounded-[40px] border border-blue-100 flex flex-col gap-4">
                  <h4 className="text-[11px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-2">
                    <Lightbulb size={16} /> If-simulation Analysis
                  </h4>
                  <div className="space-y-6 overflow-y-auto max-h-[250px] pr-2 custom-scrollbar">
                    {learningScenarios.map((s, i) => (
                      <div key={i} className="space-y-1">
                        <p className="text-xs font-black text-slate-900">{s.title}</p>
                        <p className="text-[10px] text-slate-600 leading-relaxed font-bold">{s.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50 p-6 rounded-[32px] border border-slate-100 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase">Your Participant ID</p>
                      <p className="text-xs font-black text-slate-900">{uid}</p>
                    </div>
                    <button onClick={copyUid} className="p-3 bg-white rounded-xl shadow-sm hover:bg-slate-200 transition-all">
                      <Clipboard size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6 pt-4 text-center">
              <p className="text-slate-500 font-bold">デモはこれで終了です。ご参加ありがとうございました。</p>
              <div className="flex flex-col md:flex-row gap-4">
                <button 
                  onClick={() => window.open('https://forms.gle/yag53ZjysMpuGeCPA', '_blank')}
                  className="flex-1 py-6 bg-blue-600 text-white rounded-[24px] font-black text-xl shadow-2xl hover:bg-blue-700 transition-all active:scale-95 flex items-center justify-center gap-3"
                >
                  <ExternalLink size={24} /> Answer Survey
                </button>
                <button 
                  onClick={() => {
                    localStorage.removeItem('aequity_history_global');
                    localStorage.removeItem('aequity_mission_seen');
                    window.location.reload();
                  }}
                  className="flex-1 py-6 bg-slate-100 text-slate-900 rounded-[24px] font-black text-xl hover:bg-slate-200 transition-all"
                >
                  Retry Simulation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
