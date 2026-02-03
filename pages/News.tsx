
import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { artists } from '../data/artists';
import { 
  Search, 
  MessageCircle, 
  Trophy, 
  TrendingUp, 
  Music, 
  Globe, 
  Info, 
  ArrowRight,
  Newspaper,
  ChevronDown,
  ChevronUp,
  Activity,
  Zap,
  LayoutGrid
} from 'lucide-react';
import { MarketState, Portfolio, NewsItem, ArtistMarketState } from '../types';
import { track } from '../services/trackingService';

interface NewsProps {
  market: MarketState;
  portfolio: Portfolio;
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'SNS': return <MessageCircle size={18} />;
    case 'EVENT': return <Trophy size={18} />;
    case 'CHART': return <TrendingUp size={18} />;
    case 'RELEASE': return <Music size={18} />;
    case 'MARKET': return <Globe size={18} />;
    default: return <Info size={18} />;
  }
};

const News: React.FC<NewsProps> = ({ market, portfolio }) => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [holdingsOnly, setHoldingsOnly] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const uid = localStorage.getItem("aequity_user_id") || "unknown";

  useEffect(() => {
    track("news_tab_opened", { uid });
  }, []);

  const toggleExpand = (id: string, item: any) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
      track("news_item_expanded", { 
        uid, 
        day: item.day, 
        dateISO: item.dateStr, 
        artistId: item.artistId, 
        category: item.category 
      });
    }
    setExpandedItems(newExpanded);
  };

  const handleFilterChange = (cat?: string, hold?: boolean) => {
    const newCat = cat !== undefined ? cat : activeCategory;
    const newHold = hold !== undefined ? hold : holdingsOnly;
    
    track("news_filter_used", {
      uid,
      filter_category: newCat,
      holdings_only: newHold,
      search_query: searchQuery
    });
  };

  // Flatten and aggregate news across all artists
  const allNewsHistory = useMemo(() => {
    const feed: any[] = [];
    // Cast Object.entries to properly type holdings as [string, ArtistMarketState]
    (Object.entries(market.artists) as [string, ArtistMarketState][]).forEach(([id, state]) => {
      state.news.forEach(n => {
        const artist = artists.find(a => a.id === id);
        feed.push({ 
          ...n, 
          artistId: id, 
          artistName: artist?.name, 
          artistImage: artist?.image 
        });
      });
    });
    // Reverse chronological (Latest day first, then latest items)
    return feed.sort((a, b) => {
      if (b.day !== a.day) return b.day - a.day;
      return b.dateStr.localeCompare(a.dateStr);
    });
  }, [market.artists]);

  // Today's Top Highlights
  const todayHighlights = useMemo(() => {
    const todayNews = allNewsHistory.filter(n => n.day === market.currentDay);
    // Rank by absolute impact magnitude
    return todayNews
      .sort((a, b) => Math.abs(b.impact - 1) - Math.abs(a.impact - 1))
      .slice(0, 3);
  }, [allNewsHistory, market.currentDay]);

  // Filtered History
  const filteredHistory = useMemo(() => {
    return allNewsHistory.filter(item => {
      const matchesSearch = 
        item.artistName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.headline.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = activeCategory === 'ALL' || item.category === activeCategory;
      
      const isHeld = portfolio.holdings[item.artistId]?.shares > 0;
      const matchesHoldings = !holdingsOnly || isHeld;

      return matchesSearch && matchesCategory && matchesHoldings;
    });
  }, [allNewsHistory, searchQuery, activeCategory, holdingsOnly, portfolio.holdings]);

  const categories = ['ALL', 'SNS', 'EVENT', 'CHART', 'RELEASE', 'MARKET'];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-12">
      <header>
        <div className="flex items-center gap-2 text-blue-600 font-bold mb-3">
          <Newspaper size={20} />
          <span className="uppercase tracking-widest text-sm">Artist Insights</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter">
          Market <span className="text-blue-600">News Feed</span>
        </h1>
        <p className="text-slate-500 font-bold max-w-2xl mt-4">
          シミュレーション内の全ニュース履歴を閲覧できます。マーケットの変動要因を分析し、次の投資判断に役立てましょう。
        </p>
      </header>

      {/* Today's Top Section */}
      {todayHighlights.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Zap className="text-orange-500 fill-orange-500" size={20} /> Today's Top Highlights
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {todayHighlights.map((news, idx) => (
              <div 
                key={`top-${idx}`} 
                className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                onClick={() => navigate(`/artist/${news.artistId}`)}
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    {getCategoryIcon(news.category)}
                  </div>
                  <span className="text-[10px] font-black text-slate-400 uppercase">{news.category}</span>
                </div>
                <h3 className="text-sm font-black text-slate-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">{news.headline}</h3>
                <div className="flex items-center gap-2 mt-4">
                  <img src={news.artistImage} className="w-5 h-5 rounded-full object-cover" />
                  <span className="text-[10px] font-bold text-slate-500">{news.artistName}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Filters & History */}
      <section className="space-y-8">
        <div className="bg-white p-6 rounded-[40px] border border-slate-100 shadow-xl space-y-6">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-grow relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input 
                type="text" 
                placeholder="キーワードでニュースを検索..." 
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  handleFilterChange();
                }}
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 font-bold text-slate-700"
              />
            </div>
            <div className="flex items-center gap-4 bg-slate-50 px-6 py-3 rounded-2xl shrink-0">
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Holdings Only</span>
              <button 
                onClick={() => {
                  setHoldingsOnly(!holdingsOnly);
                  handleFilterChange(undefined, !holdingsOnly);
                }}
                className={`w-12 h-6 rounded-full relative transition-all ${holdingsOnly ? 'bg-blue-600' : 'bg-slate-300'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${holdingsOnly ? 'left-7' : 'left-1'}`} />
              </button>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => {
                  setActiveCategory(cat);
                  handleFilterChange(cat);
                }}
                className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all ${
                  activeCategory === cat 
                  ? 'bg-slate-900 text-white shadow-lg' 
                  : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <LayoutGrid className="text-blue-600" size={20} /> News Timeline
          </h2>
          
          <div className="space-y-4">
            {filteredHistory.length === 0 ? (
              <div className="text-center py-20 bg-slate-50 rounded-[48px] border-2 border-dashed border-slate-200">
                <Info size={48} className="mx-auto text-slate-300 mb-4" />
                <p className="text-slate-400 font-bold">該当するニュースが見つかりませんでした。</p>
              </div>
            ) : (
              filteredHistory.map((item, idx) => {
                const itemId = `${item.artistId}-${item.day}-${idx}`;
                const isExpanded = expandedItems.has(itemId);
                const impactPct = ((item.impact - 1) * 100).toFixed(1);

                return (
                  <div 
                    key={itemId}
                    className="bg-white border border-slate-100 rounded-[32px] overflow-hidden shadow-sm hover:border-blue-200 transition-all"
                  >
                    <div 
                      className="p-6 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
                      onClick={() => toggleExpand(itemId, item)}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          item.impact >= 1 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                        }`}>
                          {getCategoryIcon(item.category)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{item.dateStr} (Day {item.day})</span>
                            <span className="text-[9px] px-2 py-0.5 bg-slate-100 text-slate-500 rounded font-black uppercase">{item.category}</span>
                            <span className="text-[9px] font-black text-blue-600">{item.artistName}</span>
                          </div>
                          <h3 className="font-black text-slate-900 group-hover:text-blue-600 transition-colors">
                            {item.headline}
                          </h3>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                        <span className={`text-xs font-black ${item.impact >= 1 ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {item.impact >= 1 ? '+' : ''}{impactPct}%
                        </span>
                        {isExpanded ? <ChevronUp size={20} className="text-slate-300" /> : <ChevronDown size={20} className="text-slate-300" />}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-6 pb-6 pt-2 space-y-4 animate-in slide-in-from-top-2">
                        <div className="bg-slate-50 p-6 rounded-2xl space-y-4">
                          <p className="text-sm text-slate-600 leading-relaxed font-bold">
                            {item.description}
                          </p>
                          <div className="grid grid-cols-2 gap-6">
                            {item.pros && (
                              <div className="space-y-2">
                                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Strengths</p>
                                <ul className="space-y-1">
                                  {item.pros.map((p: string, i: number) => (
                                    <li key={i} className="text-[10px] text-slate-500 font-bold flex items-center gap-1">
                                      <TrendingUp size={10} /> {p}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {item.cons && (
                              <div className="space-y-2">
                                <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest">Risks</p>
                                <ul className="space-y-1">
                                  {item.cons.map((c: string, i: number) => (
                                    <li key={i} className="text-[10px] text-slate-500 font-bold flex items-center gap-1">
                                      <TrendingUp className="rotate-180" size={10} /> {c}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex justify-end">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/artist/${item.artistId}`);
                            }}
                            className="text-xs font-black text-blue-600 flex items-center gap-1 hover:underline"
                          >
                            アーティスト詳細へ <ArrowRight size={14} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default News;
