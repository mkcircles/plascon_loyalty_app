import React from 'react';
import { Withdrawal } from '../types';

interface WithdrawalCardProps {
  idx: number;
  amount: number;
  date: string;
  status: string;
}

const WithdrawalCard: React.FC<WithdrawalCardProps> = ({ idx, amount, date, status }) => {
  return (
    <div
      key={idx}
      className="group flex items-center gap-4 rounded-2xl bg-white/5 p-4 shadow-sm border border-white/5 hover:bg-white/10 active:scale-[0.98] transition-all duration-300 animate-in slide-in-from-bottom-2 fade-in fill-mode-backwards"
      style={{ animationDelay: `${idx * 50}ms` }}
    >
      <div className={`flex items-center justify-center rounded-full shrink-0 size-12 border border-white/5 transition-colors ${status === 'Pending' ? 'bg-purple-500/20 text-purple-500 group-hover:bg-purple-500/30 group-hover:text-purple-300' :
        status === 'Completed' ? 'bg-green-500/20 text-green-500 group-hover:bg-green-500/30 group-hover:text-green-300' :
          'bg-red-500/20 text-red-500'
        }`}>
        <span className="material-symbols-outlined text-[24px]">
          Mobile
        </span>
      </div>

      <div className="flex flex-col flex-1 gap-1">
        <div className="flex justify-between items-start">
          <p className="text-white text-sm font-bold leading-none tracking-tight">Mobile Money</p>
          <p className="text-white text-sm font-black tracking-tight"><span className="text-white/70 text-[8px] font-medium">{localStorage.getItem('user_currency') || 'UGX'}</span> {amount}</p>
        </div>
        <div className="flex justify-between items-center">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">{date}</p>
          <div className={`flex items-center gap-1 pl-2 pr-1.5 py-0.5 rounded-md border ${status === 'Completed' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
            status === 'Processing' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' :
              'bg-red-500/10 border-red-500/20 text-red-400'
            }`}>
            <div className={`size-1.5 rounded-full ${status === 'Completed' ? 'bg-green-500' :
              status === 'Processing' ? 'bg-yellow-500 animate-pulse' :
                'bg-red-500'
              }`}></div>
            <span className="text-[9px] font-bold uppercase tracking-wider">{status}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WithdrawalCard;