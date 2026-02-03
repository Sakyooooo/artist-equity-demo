
import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import News from './pages/News';
import ArtistDetail from './pages/ArtistDetail';
import PortfolioDashboard from './components/PortfolioDashboard';
import { LayoutGrid, TrendingUp, User, Bell, PieChart, Newspaper } from 'lucide-react';
import { Portfolio, MarketState, ArtistMarketState, NewsItem, Holding } from './types';
import { initTracking, track } from './services/trackingService';
import { artists } from './data/artists';
import { generateDailyMarketMood, getLocalArtistEvent } from './services/geminiService';

const START_DATE = '2026-02-01';
const START_CASH = 3000;
const GOAL_CASH = 4500;

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const App: React.FC = () => {
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [portfolio, setPortfolio] = useState<Portfolio>({ balance: START_CASH, holdings: {} });
  const [startBalance] = useState(START_CASH);
  const [goalBalance] = useState(GOAL_CASH);
  
  // Global Market State
  const [market, setMarket] = useState<MarketState>(() => {
    const initialArtists: { [id: string]: ArtistMarketState } = {};
    artists.forEach(a => {
      const news: NewsItem[] = a.initialEvents.map((e, i) => {
        const d = new Date(START_DATE);
        d.setDate(d.getDate() - (a.initialEvents.length - i));
        return {
          day: 1,
          dateStr: d.toISOString().split('T')[0],
          artistId: a.id,
          category: e.category,
          headline: e.headline,
          description: e.description,
          impact: 1,
          isPositive: true,
          pros: ["高い拡散力"],
          cons: ["競合の台頭"]
        };
      }).reverse();

      initialArtists[a.id] = {
        prices: a.basePrices.map((p, i) => ({ day: i + 1, price: p })),
        news
      };
    });

    return {
      currentDay: 1,
      currentDate: START_DATE,
      artists: initialArtists
    };
  });

  useEffect(() => {
    initTracking();
  }, []);

  const advanceMarketDay = useCallback(async () => {
    if (market.currentDay >= 7) return;

    const nextDay = market.currentDay + 1;
    const nextDateObj = new Date(market.currentDate);
    nextDateObj.setDate(nextDateObj.getDate() + 1);
    const nextDateStr = nextDateObj.toISOString().split('T')[0];

    // STEP 1: Gemini Call (Exactly ONCE per day)
    const dailyMood = await generateDailyMarketMood(nextDay);
    
    const newArtistsState = { ...market.artists };
    const perArtistFeedback: any[] = [];
    const simulationLogs: any[] = [];

    // STEP 2: Local Processing
    artists.forEach((artist) => {
      const currentState = newArtistsState[artist.id];
      const currentPrice = currentState.prices[currentState.prices.length - 1].price;
      
      const localResult = getLocalArtistEvent(artist.name, artist.genre, dailyMood);
      
      const drift = 0.998 + Math.random() * 0.004; 
      const noise = 0.97 + Math.random() * 0.06;  
      const eventImpactClamped = Math.max(0.85, Math.min(1.15, localResult.impact));
      
      const isBearish = Math.random() < 0.3 || dailyMood.mood === 'BEAR';
      const bearishFactor = isBearish ? (0.95 + Math.random() * 0.04) : 1.0;
      
      let nextPrice = currentPrice * drift * noise * eventImpactClamped * bearishFactor;
      nextPrice = Math.max(10, Math.round(nextPrice * 10) / 10);
      
      const newNews: NewsItem = {
        day: nextDay,
        dateStr: nextDateStr,
        artistId: artist.id,
        category: localResult.category as any,
        headline: localResult.headline,
        description: localResult.description,
        impact: localResult.impact,
        isPositive: localResult.impact >= 1,
        pros: localResult.pros,
        cons: localResult.cons
      };

      newArtistsState[artist.id] = {
        prices: [...currentState.prices, { day: nextDay, price: nextPrice }],
        news: [newNews, ...currentState.news]
      };

      simulationLogs.push({
        artistId: artist.id,
        nextPrice,
        moodInfluence: dailyMood.mood
      });

      const holding = portfolio.holdings[artist.id];
      if (holding && holding.shares > 0) {
        perArtistFeedback.push({
          artistId: artist.id,
          price_before: currentPrice,
          price_after: nextPrice,
          pct_change: ((nextPrice - currentPrice) / currentPrice) * 100,
          shares: holding.shares,
          valuation_delta: (nextPrice - currentPrice) * holding.shares
        });
      }
    });

    let totalValuation = 0;
    // Cast Object.entries to properly type holdings as [string, Holding]
    (Object.entries(portfolio.holdings) as [string, Holding][]).forEach(([id, h]) => {
      const price = newArtistsState[id].prices[newArtistsState[id].prices.length - 1].price;
      totalValuation += h.shares * price;
    });

    const currentAssets = portfolio.balance + totalValuation;
    const userId = localStorage.getItem("aequity_user_id");

    track("day_advanced", { 
      uid: userId,
      day: nextDay, 
      dateISO: nextDateStr,
      current_assets: currentAssets,
      remaining_days: 7 - nextDay,
      daily_mood: dailyMood
    });

    setMarket({
      currentDay: nextDay,
      currentDate: nextDateStr,
      artists: newArtistsState
    });
  }, [market, portfolio]);

  return (
    <Router>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col">
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="text-white" size={18} />
              </div>
              <span className="font-black text-xl tracking-tighter text-slate-900">AEQUITY</span>
            </Link>
            
            <div className="hidden md:flex items-center gap-8">
              <Link to="/" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors">Market</Link>
              <Link to="/news" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors">News</Link>
              <button className="text-sm font-bold text-slate-400 cursor-not-allowed">Academy</button>
            </div>

            <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsDashboardOpen(true)}
                className="flex items-center gap-2 p-1.5 pr-3 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xs">U</div>
                <span className="text-sm font-bold text-slate-700">¥{portfolio.balance.toLocaleString()}</span>
              </button>
            </div>
          </div>
        </nav>

        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home market={market} portfolio={portfolio} onAdvanceDay={advanceMarketDay} startBalance={startBalance} goalBalance={goalBalance} />} />
            <Route path="/news" element={<News market={market} portfolio={portfolio} />} />
            <Route 
              path="/artist/:id" 
              element={<ArtistDetail portfolio={portfolio} market={market} onUpdatePortfolio={setPortfolio} />} 
            />
          </Routes>
        </main>

        <footer className="bg-slate-50 border-t border-slate-200 mt-20 py-12">
          <div className="max-w-6xl mx-auto px-4 text-center text-slate-400 text-xs">
            © 2024 Artist Equity MVP Test. Powered by Gemini AI. Day {market.currentDay}/7
          </div>
        </footer>
        
        <PortfolioDashboard 
          isOpen={isDashboardOpen} 
          onClose={() => setIsDashboardOpen(false)} 
          portfolio={portfolio}
          market={market}
        />
      </div>
    </Router>
  );
};

export default App;
