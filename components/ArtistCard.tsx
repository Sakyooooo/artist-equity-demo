
import React from 'react';
import { Link } from 'react-router-dom';
import { Artist } from '../types';
import { TrendingUp, TrendingDown, Users } from 'lucide-react';

interface ArtistCardProps {
  artist: Artist;
}

const ArtistCard: React.FC<ArtistCardProps> = ({ artist }) => {
  const currentPrice = artist.basePrices[artist.basePrices.length - 1];
  const prevPrice = artist.basePrices[artist.basePrices.length - 2] ?? currentPrice;
  const diff = currentPrice - prevPrice;
  const diffPct = ((diff / prevPrice) * 100).toFixed(1);
  const isUp = diff >= 0;

  return (
    <Link 
      to={`/artist/${artist.id}`} 
      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0">
          <img src={artist.image} alt={artist.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
        </div>
        <div className={`flex items-center gap-1 text-sm font-semibold ${isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
          {isUp ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
          {isUp ? '+' : ''}{diffPct}%
        </div>
      </div>
      
      <h3 className="text-xl font-bold text-slate-800 mb-1">{artist.name}</h3>
      <div className="flex items-center gap-2 text-slate-500 text-sm mb-4">
        <span className="bg-slate-100 px-2 py-0.5 rounded text-xs font-medium uppercase">{artist.genre}</span>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs text-slate-400 font-medium uppercase mb-0.5">Current Price</p>
          <p className="text-2xl font-bold text-slate-900">¥{currentPrice.toLocaleString()}</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity">
          Trade
        </button>
      </div>
    </Link>
  );
};

export default ArtistCard;
