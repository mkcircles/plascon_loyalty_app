import React, { useState } from 'react';
import { Withdrawal } from '../types';
import WithdrawalCard from '../components/WithdrawalCard';

interface WithdrawalsProps {
  withdrawals: Withdrawal[];
  lifetimeTotal?: number;
  onRefresh?: () => Promise<void>;
}

const Withdrawals: React.FC<WithdrawalsProps> = ({ withdrawals, lifetimeTotal = 0, onRefresh }) => {
  const [activeFilter, setActiveFilter] = useState('All Time');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (onRefresh) {
      setIsRefreshing(true);
      await onRefresh();
      setTimeout(() => setIsRefreshing(false), 1000);
    }
  };

  // Use API provided lifetime total if available, otherwise fallback to sum (which might be partial)
  // But request specifically asked for lifetime from API.
  const displayTotal = lifetimeTotal;

  // Filter logic 
  const filteredWithdrawals = withdrawals.filter(w => {
    if (activeFilter === 'Completed') return w.status === 'Completed';
    if (activeFilter === 'Processing') return w.status === 'Processing';
    if (activeFilter === 'Failed') return w.status === 'Failed';
    return true; // 'All Time'
  });

  return (
    <div className="flex flex-col flex-1 pb-24 overflow-y-auto no-scrollbar bg-background-dark relative min-h-screen">
      {/* Background Decorative Blobs */}
      <div className="fixed top-[10%] left-[-20%] w-[80%] h-[40%] bg-primary/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="fixed bottom-[10%] right-[-20%] w-[80%] h-[40%] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Header */}
      <header className="flex items-left p-4 pt-6 pb-2 justify-between sticky top-0 z-20 bg-background-dark/80 backdrop-blur-xl border-b border-white/5 transition-all duration-300">

        <h2 className="text-white text-lg font-bold tracking-tight">Wallet History</h2>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className={`size-10 flex items-center justify-center rounded-full bg-white/5 text-primary hover:bg-white/10 active:scale-90 transition-all ${isRefreshing ? 'animate-spin' : ''}`}
        >
          <span className="material-symbols-outlined text-[20px]">refresh</span>
        </button>
      </header>

      {/* Hero Card */}
      <div className="px-4 py-6 relative z-10 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="relative w-full h-[180px] rounded-[18px] overflow-hidden group shadow-2xl shadow-purple-500/20">

          {/* Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#1a3a2f] via-[#13261f] to-[#0a1410]"></div>

          {/* Content Container */}
          <div className="relative h-full px-8 flex flex-row items-center justify-between">

            {/* Left Text Content */}
            <div className="flex flex-col items-start z-10">
              <h3 className="text-white/80 text-sm font-medium uppercase font-bold tracking-wide mb-2">Lifetime Withdrawals</h3>

              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-sm text-white font-bold">{localStorage.getItem('user_currency') || 'UGX'}</span>
                <span className="text-3xl font-bold text-white tracking-tight">
                  {displayTotal.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                </span>
              </div>

              {/* Percentage (Static for now as per design, or calculated if data available) */}
              {/* <span className="text-white/70 text-sm font-medium">+3.60%</span> */}
            </div>

            {/* Right Graphic (Wavy Line) */}
            <div className="absolute right-0 top-0 bottom-0 w-[60%] flex items-center justify-end pointer-events-none">
              <svg width="100%" height="100%" viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="translate-x-[10%]">
                {/* Glow effect */}
                <path d="M10 90 C 50 90, 60 40, 100 40 S 150 90, 190 20" stroke="#2dd4bf" strokeWidth="8" strokeLinecap="round" className="opacity-30 blur-md" />
                {/* Main Line */}
                <path d="M10 90 C 50 90, 60 40, 100 40 S 150 90, 190 20" stroke="url(#gradient)" strokeWidth="6" strokeLinecap="round" />
                <defs>
                  <linearGradient id="gradient" x1="10" y1="90" x2="190" y2="20" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#60a5fa" />
                    <stop offset="1" stopColor="#2dd4bf" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="sticky top-[73px] z-10 bg-background-dark/95 backdrop-blur-md pb-2 pt-2 border-b border-white/5 mb-4 shadow-sm">
        {/* <div className="flex gap-2 px-4 overflow-x-auto no-scrollbar">
          {['All Time', 'Completed', 'Processing', 'Failed'].map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`flex h-8 shrink-0 items-center justify-center rounded-lg px-4 text-[11px] font-bold uppercase tracking-wide transition-all active:scale-95 border ${activeFilter === filter
                ? 'bg-primary text-background-dark border-primary shadow-[0_0_15px_rgba(19,236,164,0.3)]'
                : 'bg-white/5 text-slate-400 border-white/5 hover:bg-white/10 hover:text-white'
                }`}
            >
              {filter}
            </button>
          ))}
        </div> */}
      </div>

      {/* List */}
      <div className="flex flex-col gap-3 px-4 relative z-10 min-h-[300px]">
        {filteredWithdrawals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 animate-in fade-in zoom-in-95 duration-500">
            <div className="size-20 rounded-full bg-white/5 flex items-center justify-center mb-4 border border-white/5">
              <span className="material-symbols-outlined text-3xl text-slate-600">receipt_long</span>
            </div>
            <p className="text-slate-400 text-sm font-medium">No transactions found</p>
          </div>
        ) : (
          filteredWithdrawals.map((w, idx) => (
            <WithdrawalCard key={w.id || idx} amount={w.amount} date={w.date} method='Mobile Money' status={w.status} />
          ))
        )}
      </div>
    </div>
  );
};

export default Withdrawals;
