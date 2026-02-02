
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/apiService';
import { User } from '../types';

interface LoginProps {
  onLoginSuccess: (user: User, token: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const [countryCode, setCountryCode] = useState('256');

  const COUNTRIES = React.useMemo(() => {
    try {
      const env = import.meta.env.VITE_COUNTRIES;
      if (env) return JSON.parse(env);
    } catch (e) {
      console.error("Error parsing VITE_COUNTRIES", e);
    }
    return [
      { code: '256', name: 'UG' },
      { code: '254', name: 'KE' },
      { code: '255', name: 'TZ' },
    ];
  }, []);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !pin || loading || success) return;

    setLoading(true);
    setError('');

    // Ensure international format: +[CountryCode][Number without leading 0]
    const cleanPhone = phone.replace(/^0+/, '').replace(/^\+/, '').replace(/\D/g, '');
    const finalPhone = `${countryCode}${cleanPhone}`;

    try {
      const { user, token } = await api.login(finalPhone, pin);
      setSuccess(true);
      // Brief delay for the success animation to be seen
      setTimeout(() => {
        onLoginSuccess(user, token);
        navigate('/');
      }, 800);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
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
            <path d="M-50 350 Q 100 250 250 400 T 550 350 T 850 450" stroke="white" strokeWidth="2" fill="none" />

            <circle cx="600" cy="150" r="100" stroke="white" strokeWidth="1.5" fill="none" opacity="0.5" />
            <circle cx="600" cy="150" r="130" stroke="white" strokeWidth="1.5" fill="none" opacity="0.4" />
            <circle cx="600" cy="150" r="160" stroke="white" strokeWidth="1.5" fill="none" opacity="0.3" />

            <circle cx="100" cy="450" r="80" stroke="white" strokeWidth="1.5" fill="none" opacity="0.5" />
            <circle cx="100" cy="450" r="110" stroke="white" strokeWidth="1.5" fill="none" opacity="0.4" />
          </svg>
        </div>

        {/* Floating Abstract Orbs for Depth */}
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
          <h1 className="text-[36px] font-bold text-white mb-2 tracking-tight">Sign in</h1>
          <p className="text-slate-400 text-sm mb-8">Access your loyalty account</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6 w-full">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold p-3 rounded-2xl flex items-center gap-2 mb-2 animate-in fadeIn">
                <span className="material-symbols-outlined text-[16px]">error</span>
                {error}
              </div>
            )}

            {/* Email/Phone Input - Pill Shape with Country Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 ml-4 uppercase tracking-wider" htmlFor="phone">Phone</label>
              <div className="relative group">
                <div className="absolute inset-0 bg-primary/20 rounded-full blur opacity-0 group-focus-within:opacity-100 transition-opacity duration-500"></div>
                <div className="relative flex items-center bg-white/5 border border-white/10 rounded-md focus-within:border-primary/50 focus-within:bg-white/10 transition-all h-12 px-1">

                  {/* Country Selector */}
                  <div className="flex items-center h-full pl-4 pr-2 border-r border-white/10 shrink-0 w-[150px]">
                    <span className="material-symbols-outlined text-slate-500 text-[20px] mr-2">public</span>
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="bg-transparent text-white font-bold text-sm focus:outline-none appearance-none cursor-pointer w-full outline-none"
                    >
                      <option disabled value="" className="bg-[#0a1410] text-white">Select Country</option>
                      {COUNTRIES.map((country: { code: string; name: string }) => (
                        <option key={country.code} value={country.code} className="bg-surface-dark text-white">
                          {country.name} +{country.code}
                        </option>
                      ))}
                    </select>
                    <span className="material-symbols-outlined text-slate-500 text-[14px]">arrow_drop_down</span>
                  </div>

                  <input
                    className="w-full bg-transparent text-white focus:outline-none placeholder:text-slate-600 font-medium text-sm pl-4 [&:-webkit-autofill]:shadow-[0_0_0_30px_#1e2925_inset] [&:-webkit-autofill]:-webkit-text-fill-color-white caret-primary"
                    id="phone"
                    placeholder="700 000000"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={loading || success}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center px-4">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider" htmlFor="pin">
                  5-digit PIN
                </label>
                <button type="button" className="text-xs font-bold text-primary hover:underline" disabled={loading || success}>
                  Forgot PIN?
                </button>
              </div>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-5 top-1/2 -translate-y-1/2 text-primary/70 text-[20px]">lock</span>
                <input
                  className="form-input flex w-full rounded-2xl text-white focus:outline-0 focus:ring-1 focus:ring-primary/50 border border-white/10 bg-surface-dark h-12 placeholder:text-slate-600 pl-14 pr-14 text-base font-medium tracking-wide transition-all"
                  id="pin"
                  inputMode="numeric"
                  maxLength={5}
                  placeholder="Enter your 5-digit PIN"
                  type={showPin ? 'text' : 'password'}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  disabled={loading || success}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                >
                  <span className="material-symbols-outlined text-[22px]">
                    {showPin ? 'visibility' : 'visibility_off'}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || success}
              className={`flex w-full cursor-pointer items-center justify-center rounded-2xl h-16 px-5 transition-all shadow-[0_10px_30px_rgba(19,236,164,0.1)] mt-8 disabled:opacity-80 active:scale-[0.98] ${success ? 'bg-green-500 text-white' : 'bg-primary text-[#0a1410] hover:brightness-110'
                }`}
            >
              {loading ? (
                <div className="size-6 border-2 border-[#0a1410] border-t-transparent rounded-full animate-spin"></div>
              ) : success ? (
                <div className="flex items-center gap-2 animate-in zoom-in-75 duration-300">
                  <span className="material-symbols-outlined font-black">check_circle</span>
                  <span className="font-black text-lg">Login Success</span>
                </div>
              ) : (
                <span className="text-lg font-bold">Log in</span>
              )}
            </button>
          </form>
        </div>

        <div className="mt-12 text-center">
          <p className="text-slate-400 text-sm font-medium">
            Don't have an account?
            <Link to="/signup" className="text-primary font-bold hover:underline ml-1">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
