
import React, { useState } from 'react';
import { User, LoyaltyCode } from '../types';
import { getStoredUser, api } from '../services/apiService';
import PromoCode from '../components/PromoCode';

interface DashboardProps {
  user?: User;
  codes: LoyaltyCode[];
  onRedeem: (code: string) => Promise<boolean>;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, codes, onRedeem, onLogout }) => {
  const [redeemCode, setRedeemCode] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [showChangePin, setShowChangePin] = useState(false);
  const [pinData, setPinData] = useState({ oldPin: '', newPin: '', confirmPin: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Use prop user if available (reactive), fallback to storage
  const loggedInUser = user || getStoredUser();

  const handleRedeemClick = async () => {
    if (!redeemCode.trim() || loading || loggedInUser?.status !== 'approved') return;

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      // Use the onRedeem prop which handles updating points, history, and PROFILE globally
      await onRedeem(redeemCode.trim());
      setRedeemCode('');
      setSuccess(true);
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to redeem code.');
    } finally {


      setLoading(false);
    }
  };

  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    alert('PIN updated successfully!');
    setShowChangePin(false);
    setPinData({ oldPin: '', newPin: '', confirmPin: '' });
  };

  // Balance from wallet
  const balance = loggedInUser?.wallet?.wallet_balance ?? 0;

  return (


    <div className="flex flex-col flex-1 px-6 pt-8 pb-32 overflow-y-auto no-scrollbar relative bg-background-dark min-h-screen">
      {/* Background Decorative Blobs */}
      <div className="fixed top-[-10%] right-[-20%] w-[80%] h-[40%] bg-primary/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="fixed bottom-[-10%] left-[-20%] w-[80%] h-[40%] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Header */}
      <div className="relative z-50 flex items-center justify-between mb-10 animate-in fade-in slide-in-from-top-4 duration-500">
        <div className="flex items-center gap-4">
          <div className="relative group cursor-pointer">
            <div className="size-12 rounded-2xl p-0.5 bg-gradient-to-br from-primary/50 to-transparent group-hover:from-primary transition-all duration-300">
              <div className="w-full h-full rounded-[14px] bg-surface-dark flex items-center justify-center font-bold text-lg text-primary overflow-hidden">
                {loggedInUser?.name?.charAt(0) || 'U'}
              </div>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium text-slate-400">Welcome back,</span>
            <h2 className="text-xl font-bold text-white tracking-tight">{loggedInUser?.name?.split(' ')[0]}</h2>
          </div>
        </div>

        <div className="relative">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`size-10 flex items-center justify-center rounded-xl transition-all duration-300 ${showSettings ? 'bg-primary text-background-dark rotate-90 shadow-[0_0_20px_rgba(19,236,164,0.3)]' : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'}`}
          >
            <span className="material-symbols-outlined text-[20px]">settings</span>
          </button>

          {showSettings && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowSettings(false)}></div>
              <div className="absolute right-0 mt-3 w-48 bg-[#0f1c16] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-80 animate-in zoom-in-95 duration-200 origin-top-right backdrop-blur-xl">
                <button
                  onClick={() => { setShowChangePin(true); setShowSettings(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-white/5 transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px] text-slate-400">lock_reset</span>
                  <span className="text-sm font-semibold text-white">Security</span>
                </button>
                <div className="h-px bg-white/5 mx-4"></div>
                <button
                  onClick={onLogout}
                  className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-red-500/10 transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px] text-red-500">logout</span>
                  <span className="text-sm font-semibold text-red-500">Sign Out</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modern Wallet Card */}
      <div className="relative z-10 w-full p-1 rounded-[12px] mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100 shadow-xl">
        <div className="relative w-full rounded-[12px]  border border-white/5 p-5 overflow-hidden">
          {/* Abstract shapes */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/10 rounded-full blur-[60px] translate-y-1/3 -translate-x-1/4"></div>

          <div className="relative z-10 flex flex-col justify-between h-30">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold text-primary/80 uppercase tracking-widest bg-primary/10 px-2 py-1 rounded-md mb-2 inline-block">Loyalty Balance</span>
                <div className="flex items-baseline gap-1">
                  <h1 className="text-[24px] font-bold text-white tracking-tight leading-none bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                    {balance.toLocaleString()}
                  </h1>
                  <span className="text-[8px] font-bold text-slate-500">PTS</span>
                </div>
              </div>
              <div className="size-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-md">
                {loggedInUser?.status === 'approved' && (
                  <span className="material-symbols-outlined text-primary text-[20px]" title="Approved">verified</span>
                )}
                {loggedInUser?.status === 'pending' && (
                  <span className="material-symbols-outlined text-yellow-500 text-[20px]" title="Pending">pending</span>
                )}
                {loggedInUser?.status === 'suspended' && (
                  <span className="material-symbols-outlined text-red-500 text-[20px]" title="Suspended">lock_person</span>
                )}
              </div>
            </div>

            <div className="flex items-end justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-0">Membership </span>
                <span className="text-sm font-bold text-white capitalize">{JSON.parse(localStorage.getItem('user') || '{}').group || ''}</span>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Unified Redeem Section */}
      <div className="relative z-10 mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
        <div className="flex items-center justify-between px-1 mb-4">
          <h3 className="text-xs font-semibold uppercase text-white">Quick Actions</h3>
        </div>

        {error && (
          <div className="mb-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold px-4 py-3 rounded-xl flex items-center gap-3 animate-in shake-in duration-300">
            <span className="material-symbols-outlined text-[18px]">error</span>
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-bold px-4 py-3 rounded-xl flex items-center gap-3 animate-in zoom-in-95 duration-300">
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
            Code redeemed successfully!
          </div>
        )}

        <div className="p-1 rounded-[12px] bg-gradient-to-b from-white/10 to-white/0">
          <div className="bg-surface-dark border border-white/5 rounded-[12px] p-0 flex items-center gap-2 pr-2 shadow-lg">
            <div className="flex-1 relative h-14 bg-black/20 rounded-xl border border-white/5 focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20 transition-all flex items-center px-4 overflow-hidden">
              <span className="material-symbols-outlined text-slate-500 mr-3">redeem</span>
              <input
                className="w-full bg-transparent text-white placeholder:text-slate-600 font-medium text-sm focus:outline-none tracking-widest uppercase disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder={loggedInUser?.status === 'approved' ? "ENTER VOUCHER CODE" : "ACCOUNT PENDING"}
                type="text"
                value={redeemCode}
                onChange={(e) => setRedeemCode(e.target.value)}
                disabled={loading || loggedInUser?.status !== 'approved'}
              />
            </div>
            <button
              onClick={handleRedeemClick}
              disabled={loading || !redeemCode.trim() || loggedInUser?.status !== 'approved'}
              className="size-14 rounded-2xl bg-primary text-background-dark flex items-center justify-center hover:brightness-110 active:scale-95 transition-all shadow-[0_0_20px_rgba(19,236,164,0.3)] disabled:opacity-50 disabled:shadow-none disabled:bg-slate-700 disabled:text-slate-500"
            >
              {loading ? (
                <div className="size-5 border-2 border-background-dark/30 border-t-background-dark rounded-full animate-spin"></div>
              ) : (
                <span className="material-symbols-outlined text-[24px]">arrow_forward</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Recent History */}
      <div className="flex flex-col flex-1 relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
        <div className="flex items-center justify-between mb-4 px-1">
          <h3 className="text-xs font-semibold uppercase text-white">Recent Activity</h3>
          <span className="text-xs font-bold text-slate-500">Last 4 items</span>
        </div>

        <div className="flex flex-col gap-3">
          {codes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-6 bg-surface-dark border border-dashed border-white/10 rounded-[32px]">
              <div className="size-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-2xl text-slate-600">history_edu</span>
              </div>
              <p className="text-slate-400 text-sm font-medium text-center">No activity yet. Scan a code to get started!</p>
            </div>
          ) : (
            codes.slice(0, 4).map((c) => (
              <PromoCode
                key={c.id}
                code={c.code}
                points={c.points}
                date={c.date}
                status={c.status}
              />
            ))
          )}
        </div>
      </div>

      {/* Security Dialog - Glassmorphism */}
      {showChangePin && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
          <div className="absolute inset-0 bg-[#0a1410]/80 backdrop-blur-md animate-in fade-in duration-200" onClick={() => setShowChangePin(false)}></div>
          <div className="relative w-full max-w-sm bg-[#13261f] border border-white/10 rounded-[32px] p-8 shadow-2xl animate-in zoom-in-95 slide-in-from-bottom-8 duration-300">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Change PIN</h3>
              <button onClick={() => setShowChangePin(false)} className="size-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-slate-400 transition-colors">
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleChangePin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">Current PIN</label>
                <div className="h-14 bg-black/20 border border-white/10 rounded-2xl flex items-center px-4 focus-within:border-primary/50 transition-all">
                  <span className="material-symbols-outlined text-slate-500 mr-3">lock</span>
                  <input type="password" maxLength={5} inputMode="numeric" className="w-full bg-transparent text-white focus:outline-none font-mono tracking-[0.3em] placeholder:tracking-normal placeholder:text-slate-600" placeholder="•••••" value={pinData.oldPin} onChange={(e) => setPinData({ ...pinData, oldPin: e.target.value })} required />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">New PIN</label>
                <div className="h-14 bg-black/20 border border-white/10 rounded-2xl flex items-center px-4 focus-within:border-primary/50 transition-all">
                  <span className="material-symbols-outlined text-slate-500 mr-3">key</span>
                  <input type="password" maxLength={5} inputMode="numeric" className="w-full bg-transparent text-white focus:outline-none font-mono tracking-[0.3em] placeholder:tracking-normal placeholder:text-slate-600" placeholder="•••••" value={pinData.newPin} onChange={(e) => setPinData({ ...pinData, newPin: e.target.value })} required />
                </div>
              </div>

              <button type="submit" className="w-full h-14 bg-primary text-background-dark font-bold text-sm uppercase tracking-wider rounded-2xl mt-4 hover:brightness-110 active:scale-[0.98] transition-all shadow-lg flex items-center justify-center gap-2">
                <span>Update Credentials</span>
                <span className="material-symbols-outlined text-[18px]">check</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
