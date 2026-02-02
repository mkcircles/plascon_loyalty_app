
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import VerifyOTP from './pages/VerifyOTP';
import SetupPin from './pages/SetupPin';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import Withdrawals from './pages/Withdrawals';
import ColorTool from './pages/ColorTool';
import Onboarding from './pages/Onboarding';
import Navigation from './components/Navigation';
import { User, LoyaltyCode, Withdrawal, ColorData } from './types';

import { api } from './services/apiService';

const RequireOnboarding = ({ children }: { children: React.ReactElement }) => {
  const hasSeenOnboarding = localStorage.getItem('has_seen_onboarding');
  if (!hasSeenOnboarding) {
    return <Navigate to="/onboarding" replace />;
  }
  return children;
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const savedUser = localStorage.getItem('user_profile');
      if (savedUser) return JSON.parse(savedUser);

      // Fallback to legacy 'user' key
      const legacyUser = localStorage.getItem('user');
      if (legacyUser) return JSON.parse(legacyUser);

      return null;
    } catch {
      return null;
    }
  });

  const [codes, setCodes] = useState<LoyaltyCode[]>([]);
  const [historyMeta, setHistoryMeta] = useState<any>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [withdrawalLifetime, setWithdrawalLifetime] = useState<number>(0);
  const [savedColors, setSavedColors] = useState<ColorData[]>([
    { hex: '#13eca4', name: 'Emerald Gem', rgb: '19, 236, 164' },
    { hex: '#ff5733', name: 'Sunset Orange', rgb: '255, 87, 51' }
  ]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const savedPhone = localStorage.getItem('user_phone');

    if (token) {
      api.getProfile()
        .then(userData => {
          // Merge with existing user data to preserve fields like name if the profile endpoint returns partial data
          setUser((currentUser) => {
            const enrichedUser = {
              ...userData,
              name: userData.name || currentUser?.name || (userData as any).fullname || '',
              phone: userData.phone || savedPhone || currentUser?.phone || '',
              wallet: userData.wallet || currentUser?.wallet
            };
            localStorage.setItem('user_profile', JSON.stringify(enrichedUser));
            fetchAppData(enrichedUser.phone);
            return enrichedUser;
          });
        })
        .catch((err) => {
          console.error("Profile fetch failed:", err);
          if (err.message?.toLowerCase().includes('unauthorized') ||
            err.message?.toLowerCase().includes('token')) {
            handleLogout();
          }
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const fetchAppData = async (phoneOverride?: string) => {
    const phone = phoneOverride || user?.phone || localStorage.getItem('user_phone');
    if (!phone) return;

    setIsRefreshing(true);
    try {
      const [historyData, withdrawalsData] = await Promise.all([
        api.getLoyaltyHistory(phone),
        api.getWithdrawals(phone)
      ]);
      console.log("App.tsx: Fetched history data:", historyData);
      setCodes(historyData.data);
      setHistoryMeta(historyData.meta);
      setWithdrawals(withdrawalsData.withdrawals);
      setWithdrawalLifetime(withdrawalsData.lifetime);
      setRequestError(null);
    } catch (err: any) {
      console.error('Failed to sync app data:', err);
      setRequestError(err.message || "Failed to sync data");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleLoginSuccess = (userData: User, token: string) => {
    localStorage.setItem('auth_token', token);
    if (userData.phone) {
      localStorage.setItem('user_phone', userData.phone);
    }
    localStorage.setItem('user_profile', JSON.stringify(userData));

    // Currency Detection Logic
    try {
      const countriesEnv = import.meta.env.VITE_COUNTRIES;
      if (countriesEnv) {
        const countries: { code: string; currency: string }[] = JSON.parse(countriesEnv);
        // Normalize phone: remove +, remove leading zeros if any (though usually stored as full format)
        // User data phone usually comes as 256... or +256...
        const cleanPhone = (userData.phone || '').replace(/^\+/, '');

        const matchedCountry = countries.find(c => cleanPhone.startsWith(c.code));
        if (matchedCountry) {
          localStorage.setItem('user_currency', matchedCountry.currency);
        } else {
          // Fallback to default if not matched (e.g. UGX or read from another env)
          localStorage.setItem('user_currency', 'UGX');
        }
      }
    } catch (e) {
      console.error("Failed to detect currency:", e);
      localStorage.setItem('user_currency', 'UGX');
    }

    setUser(userData);
    fetchAppData(userData.phone);
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_profile');
    localStorage.removeItem('user_phone');
    setUser(null);
    setCodes([]);
    setWithdrawals([]);
  };

  const handleRedeem = async (code: string) => {
    const phone = user?.phone || localStorage.getItem('user_phone');

    if (!user || !phone) {
      throw new Error("User session is invalid. Please log in again.");
    }

    try {
      const result = await api.submitRedeemCode(code, phone);
      setCodes(prev => [result, ...prev]);

      const updatedUser = await api.getProfile();
      const enrichedUser = { ...updatedUser, phone };
      setUser(enrichedUser);
      localStorage.setItem('user_profile', JSON.stringify(enrichedUser));

      return true;
    } catch (err) {
      console.error('Redeem failed:', err);
      throw err;
    }
  };

  const handleSaveColor = (color: ColorData) => {
    if (!savedColors.some(c => c.hex.toLowerCase() === color.hex.toLowerCase())) {
      setSavedColors([color, ...savedColors]);
    }
  };

  const handleDeleteColor = (hex: string) => {
    setSavedColors(savedColors.filter(c => c.hex !== hex));
  };

  if (loading && !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background-dark">
        <div className="size-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <HashRouter>
      <div className="flex flex-col min-h-screen bg-background-light dark:bg-background-dark max-w-md mx-auto shadow-2xl relative overflow-x-hidden pt-[env(safe-area-inset-top)]">
        <Routes>
          <Route path="/onboarding" element={!user ? <Onboarding /> : <Navigate to="/" />} />
          <Route path="/login" element={!user ? (
            <RequireOnboarding>
              <Login onLoginSuccess={handleLoginSuccess} />
            </RequireOnboarding>
          ) : <Navigate to="/" />} />
          <Route path="/signup" element={!user ? <Signup onSignupSuccess={handleLoginSuccess} /> : <Navigate to="/" />} />
          <Route path="/verify-otp" element={<VerifyOTP />} />
          <Route path="/setup-pin" element={<SetupPin onLoginSuccess={handleLoginSuccess} />} />

          <Route path="/" element={user ? <Dashboard user={user} codes={codes} onRedeem={handleRedeem} onLogout={handleLogout} /> : <Navigate to="/login" />} />
          <Route path="/history" element={user ? <History codes={codes} meta={historyMeta} error={requestError} onRefresh={() => user && fetchAppData(user.phone)} isRefreshing={isRefreshing} /> : <Navigate to="/login" />} />
          <Route path="/withdrawals" element={user ? <Withdrawals withdrawals={withdrawals} lifetimeTotal={withdrawalLifetime} onRefresh={() => user && fetchAppData(user.phone)} /> : <Navigate to="/login" />} />
          <Route path="/color-tool" element={user ? (
            <ColorTool
              savedColors={savedColors}
              onSaveColor={handleSaveColor}
              onDeleteColor={handleDeleteColor}
            />
          ) : <Navigate to="/login" />} />
        </Routes>

        {user && <Navigation />}
      </div>
    </HashRouter>
  );
};

export default App;
