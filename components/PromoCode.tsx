import React from 'react';

interface PromoCodeProps {
  code: string;
  points: number;
  date: string;
  status: string;
}

const PromoCode: React.FC<PromoCodeProps> = ({ code, points, date, status }) => {
  // Normalize status for consistent styling
  const normalizedStatus = status?.toLowerCase() || 'pending';
  const isApproved = normalizedStatus === 'approved' || normalizedStatus === 'valid';
  const isPending = normalizedStatus === 'pending';
  const isInvalid = !isApproved && !isPending;

  // Configuration based on status
  const config = {
    approved: {
      borderColor: 'border-primary/20',
      bgColor: 'bg-[#13261f]/80',
      iconBg: 'bg-primary/20',
      iconColor: 'text-primary',
      icon: 'verified',
      textColor: 'text-white',
      badgeBg: 'bg-primary/10',
      badgeText: 'text-primary',
      pointsColor: 'text-primary',
      statusText: 'Approved'
    },
    pending: {
      borderColor: 'border-yellow-500/20',
      bgColor: 'bg-yellow-900/10',
      iconBg: 'bg-yellow-500/20',
      iconColor: 'text-yellow-500',
      icon: 'schedule',
      textColor: 'text-white',
      badgeBg: 'bg-yellow-500/10',
      badgeText: 'text-yellow-500',
      pointsColor: 'text-yellow-500',
      statusText: 'Pending'
    },
    invalid: {
      borderColor: 'border-red-500/20',
      bgColor: 'bg-red-900/10',
      iconBg: 'bg-red-500/20',
      iconColor: 'text-red-500',
      icon: 'error',
      textColor: 'text-white/60', // Dimmed for invalid
      badgeBg: 'bg-red-500/10',
      badgeText: 'text-red-500',
      pointsColor: 'text-slate-500',
      statusText: 'Invalid'
    }
  };

  const currentConfig = isApproved ? config.approved : isPending ? config.pending : config.invalid;

  // Format date safely
  let formattedDate = date;
  try {
    const d = new Date(date);
    if (!isNaN(d.getTime())) {
      formattedDate = new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      }).format(d);
    }
  } catch (e) {
    // Keep original string if parsing fails
  }

  return (
    <div className={`group relative flex items-center justify-between p-3.5 rounded-xl border backdrop-blur-md transition-all duration-300 hover:scale-[1.01] ${currentConfig.borderColor} ${currentConfig.bgColor} hover:border-white/10 hover:shadow-lg`}>
      <div className="flex items-center gap-3.5">
        {/* Status Icon */}
        <div className={`flex size-10 items-center justify-center`}>
          <span className={`material-symbols-outlined text-[20px] ${currentConfig.iconColor} filled-icon`}>
            {currentConfig.icon}
          </span>
        </div>

        {/* Code & Date */}
        <div className="flex flex-col gap-0.5">
          <span className={`text-xs font-black tracking-[0.15em] uppercase ${currentConfig.textColor}`}>
            {code}
          </span>
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
            <span className="material-symbols-outlined text-[12px]">calendar_today</span>
            <span>{formattedDate}</span>
          </div>
        </div>
      </div>

      {/* Points & Status */}
      <div className="flex flex-col items-end gap-1">
        <span className={`text-sm font-black ${currentConfig.pointsColor}`}>
          {isApproved ? `+${points}` : '0'}
          <span className="ml-1 text-[9px] font-bold text-slate-500 align-top">PTS</span>
        </span>
        <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest ${currentConfig.badgeBg} ${currentConfig.badgeText}`}>
          {status}
        </span>
      </div>
    </div>
  );
};

export default PromoCode;
