
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '../services/apiService';
import { User } from '../types';

interface SetupPinProps {
    onLoginSuccess?: (user: User, token: string) => void;
}

const SetupPin: React.FC<SetupPinProps> = ({ onLoginSuccess }) => {
    const [pin, setPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [showPin, setShowPin] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { phone, otp } = location.state || {}; // In real flow, token might be here

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading || success) return;

        if (pin !== confirmPin) {
            setError("PINs do not match");
            return;
        }
        if (pin.length !== 5) {
            setError("PIN must be 5 digits");
            return;
        }

        setLoading(true);
        setError('');

        try {
            // API call placeholder - to be replaced with real backend
            // Assuming setupPin returns the final authenticated user session
            const { user, token } = await api.setupPin(phone, pin, confirmPin);
            setSuccess(true);

            setTimeout(() => {
                if (onLoginSuccess) {
                    onLoginSuccess(user, token);
                }
                navigate('/');
            }, 800);
        } catch (err: any) {
            setError(err.message || 'Failed to set PIN. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="relative w-full h-screen bg-[#0a1410] overflow-hidden flex flex-col font-display">
            {/* Top Graphic Section */}
            <div className="relative w-full h-[45%] bg-gradient-to-br from-[#10b981] to-[#059669] overflow-hidden">
                {/* Organic Contour Lines Pattern */}
                <div className="absolute inset-0 opacity-20 pointer-events-none">
                    <svg className="w-full h-full" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
                        <path d="M-50 200 Q 100 100 250 250 T 550 200 T 850 300" stroke="white" strokeWidth="2" fill="none" />
                        <path d="M-50 250 Q 100 150 250 300 T 550 250 T 850 350" stroke="white" strokeWidth="2" fill="none" />
                        <path d="M-50 300 Q 100 200 250 350 T 550 300 T 850 400" stroke="white" strokeWidth="2" fill="none" />
                    </svg>
                </div>

                {/* Floating Abstract Orbs */}
                <div className="absolute top-10 right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                <div className="absolute bottom-20 left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>

                {/* Wave Divider */}
                <div className="absolute bottom-[-1px] left-0 w-full leading-none">
                    <svg viewBox="0 0 1440 320" className="w-full h-auto block" preserveAspectRatio="none">
                        <path fill="#0a1410" fillOpacity="1" d="M0,224L48,213.3C96,203,192,181,288,181.3C384,181,480,203,576,224C672,245,768,267,864,250.7C960,235,1056,181,1152,165.3C1248,149,1344,171,1392,181.3L1440,192L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
                    </svg>
                </div>
            </div>

            {/* Bottom Content Section */}
            <div className="flex-1 bg-[#0a1410] px-8 -mt-6 relative z-10 flex flex-col items-center">
                <div className="w-full max-w-sm">
                    <h1 className="text-[36px] font-bold text-white mb-2 tracking-tight">Secure Account</h1>
                    <p className="text-slate-400 text-sm mb-8">
                        Set a 5-digit PIN to protect your loyalty points.
                    </p>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-6 w-full">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold p-3 rounded-2xl flex items-center gap-2 mb-2 animate-in fadeIn">
                                <span className="material-symbols-outlined text-[16px]">error</span>
                                {error}
                            </div>
                        )}

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-400 ml-4 uppercase tracking-wider" htmlFor="pin">PIN</label>
                            <div className="relative group">
                                <div className="relative flex items-center bg-white/5 border border-white/10 rounded-full focus-within:border-primary/50 focus-within:bg-white/10 transition-all h-14 px-5">
                                    <span className="material-symbols-outlined text-slate-500 text-[20px] mr-3">lock</span>
                                    <input
                                        className="w-full bg-transparent text-white focus:outline-none placeholder:text-slate-600 font-medium text-lg tracking-widest"
                                        id="pin"
                                        placeholder="•••••"
                                        type={showPin ? 'text' : 'password'}
                                        maxLength={5}
                                        value={pin}
                                        onChange={(e) => setPin(e.target.value)}
                                        disabled={loading || success}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPin(!showPin)}
                                        className="ml-2 text-slate-500 hover:text-white transition-colors p-1"
                                    >
                                        <span className="material-symbols-outlined text-[20px]">
                                            {showPin ? 'visibility' : 'visibility_off'}
                                        </span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-400 ml-4 uppercase tracking-wider" htmlFor="confirmPin">Confirm PIN</label>
                            <div className="relative group">
                                <div className="relative flex items-center bg-white/5 border border-white/10 rounded-full focus-within:border-primary/50 focus-within:bg-white/10 transition-all h-14 px-5">
                                    <span className="material-symbols-outlined text-slate-500 text-[20px] mr-3">lock_reset</span>
                                    <input
                                        className="w-full bg-transparent text-white focus:outline-none placeholder:text-slate-600 font-medium text-lg tracking-widest"
                                        id="confirmPin"
                                        placeholder="•••••"
                                        type={showPin ? 'text' : 'password'}
                                        maxLength={5}
                                        value={confirmPin}
                                        onChange={(e) => setConfirmPin(e.target.value)}
                                        disabled={loading || success}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || success}
                            className={`w-full rounded-full h-14 font-extrabold text-lg mt-4 shadow-lg shadow-primary/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${success ? 'bg-green-500 text-white' : 'bg-gradient-to-r from-primary to-[#00c985] text-[#0a1410] hover:brightness-110'
                                }`}
                        >
                            {loading ? (
                                <div className="size-5 border-2 border-[#0a1410] border-t-transparent rounded-full animate-spin"></div>
                            ) : success ? (
                                <span>Success!</span>
                            ) : (
                                <span>Save PIN</span>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default SetupPin;
