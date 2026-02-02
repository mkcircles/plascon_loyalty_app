import React, { useState, useEffect } from 'react';
import { LoyaltyCode } from '../types';
import PromoCode from '../components/PromoCode';
import { getStoredUser, api } from '../services/apiService';

interface HistoryProps {
  codes: LoyaltyCode[];
  meta?: any;
  error?: string | null;
  onRefresh?: () => Promise<void>;
  isRefreshing?: boolean;
}

const History: React.FC<HistoryProps> = ({ codes, meta, error, onRefresh, isRefreshing }) => {
  const [localCodes, setLocalCodes] = useState<LoyaltyCode[]>(codes);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const user = getStoredUser();

  // Determine if there is more content based on metadata
  const checkHasMore = (meta: any) => {
    if (!meta) return false;
    // Standard Laravel pagination
    if (meta.current_page && meta.last_page) {
      return meta.current_page < meta.last_page;
    }
    // Cursor pagination or simple next_page_url check
    if (meta.next_page_url) return true;

    return false;
  };

  // Sync with props and check initial pagination state
  useEffect(() => {
    setLocalCodes(codes);
    setPage(1);
    setHasMore(checkHasMore(meta));
  }, [codes, meta]);

  const handleLoadMore = async () => {
    if (!user || isLoadingMore) return;

    setIsLoadingMore(true);
    const nextPage = page + 1;

    try {
      const res = await api.getLoyaltyHistory(user.msisdn, nextPage);

      if (res.data.length > 0) {
        // Filter out duplicates just in case
        const newCodes = res.data.filter(newCode =>
          !localCodes.some(existing => existing.id === newCode.id)
        );

        if (newCodes.length > 0) {
          setLocalCodes(prev => [...prev, ...newCodes]);
          setPage(nextPage);
        }

        setHasMore(checkHasMore(res.meta));
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error loading more history:', error);
    } finally {
      setIsLoadingMore(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 pb-24 overflow-y-auto no-scrollbar bg-background-dark">
      <header className="sticky top-0 z-50 w-full bg-background-dark/80 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center justify-between px-4 py-3 h-16">
          <h1 className="text-lg font-bold tracking-tight text-white">Code History</h1>
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="text-primary text-sm font-bold flex items-center gap-2 disabled:opacity-50"
          >
            {isRefreshing && <span className="material-symbols-outlined text-[18px] animate-spin">refresh</span>}
            <span>{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
          </button>
        </div>
      </header>

      <div className="px-4 ">
        <div className="rounded-2xl bg-surface-dark/50 border border-white/5 grid grid-cols-2 divide-x divide-white/5 overflow-hidden">
          <div className="px-6 py-5 flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase text-slate-300">Total Codes</span>
            <span className="text-md font-bold text-white tracking-tight">
              {localCodes.length}
            </span>
          </div>
          <div className="px-6 py-5 flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase text-slate-300">Lifetime Earned</span>
            <div className="flex items-baseline gap-1">
              <span className="text-md font-bold text-white tracking-tight">
                {localCodes.reduce((acc, c) => acc + (c.points || 0), 0)}
              </span>
              <span className="text-[8px] font-medium text-slate-500">PTS</span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-3">
        {localCodes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-10 text-center opacity-50">
            <div className="size-20 bg-surface-dark rounded-full flex items-center justify-center mb-4 border border-white/5">
              <span className="material-symbols-outlined text-4xl text-slate-500">history_edu</span>
            </div>
            <h3 className="text-white font-bold mb-1">{error ? "Error Loading Data" : "No codes found"}</h3>
            <p className="text-slate-400 text-xs">
              {error
                ? error
                : isRefreshing
                  ? "Syncing your history..."
                  : "When you submit loyalty codes, they will appear here."}
            </p>
            {onRefresh && (
              <button
                onClick={onRefresh}
                className="mt-6 px-6 py-2 bg-white/5 hover:bg-white/10 text-white rounded-full text-xs font-bold transition-all"
              >
                {error ? "Retry Connection" : "Check for updates"}
              </button>
            )}
          </div>
        ) : (
          <>
            {localCodes.map((c) => (
              <PromoCode
                key={c.id}
                code={c.code}
                points={c.points}
                date={c.date}
                status={c.status}
              />
            ))}

            {hasMore && (
              <button
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                className="mt-4 w-full py-4 rounded-xl bg-surface-dark border border-white/10 text-slate-300 font-bold text-sm hover:bg-white/5 transition-all flex items-center justify-center gap-2"
              >
                {isLoadingMore ? (
                  <>
                    <span className="size-4 border-2 border-slate-500 border-t-white rounded-full animate-spin"></span>
                    <span>Loading...</span>
                  </>
                ) : (
                  <>
                    <span>Show More</span>
                    <span className="material-symbols-outlined text-lg">expand_more</span>
                  </>
                )}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default History;
