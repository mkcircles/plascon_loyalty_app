
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/apiService';
import { User } from '../types';


interface SignupProps {
  onSignupSuccess: (user: User, token: string) => void;
}

const COUNTRIES = [
  { code: '256', name: 'UG' },
  { code: '254', name: 'KE' },
  { code: '255', name: 'TZ' },
];

const Signup: React.FC<SignupProps> = ({ onSignupSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    district: '',
    address: '',
    group: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [countryCode, setCountryCode] = useState('256');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || success) return;

    setLoading(true);
    setError('');

    // Ensure international format
    const cleanPhone = formData.phone.replace(/^0+/, '').replace(/^\+/, '').replace(/\D/g, '');
    const finalData = { ...formData, phone: `${countryCode}${cleanPhone}` };

    try {
      await api.signup(finalData);
      setSuccess(true);
      setTimeout(() => {
        console.log(finalData);
        // Navigate to OTP verification passing the phone number
        navigate('/verify-otp', { state: { phone: finalData.phone } });
      }, 800);
    } catch (err: any) {
      setError(err.message || 'Signup failed. Please try again.');
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="flex flex-col flex-1 px-6 pb-20 pt-10 max-w-md mx-auto w-full min-h-screen overflow-y-auto no-scrollbar bg-background-dark">
      <div className="flex flex-col gap-2 mb-8 animate-in fade-in slide-in-from-top-2">
        <div className="size-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-4 border border-primary/20">
          <span className="material-symbols-outlined text-primary text-3xl filled-icon">loyalty</span>
        </div>
        <h1 className="text-white tracking-tight text-[32px] font-bold leading-tight">Create Account</h1>
        <p className="text-slate-400 text-base font-medium leading-normal">
          Sign up to start turning codes into points.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold p-3 rounded-xl text-center animate-in shake-in duration-300">
            {error}
          </div>
        )}

        {[
          { label: 'Full Name', name: 'name', type: 'text', icon: 'person', placeholder: 'John Doe' },
          { label: 'Phone Number', name: 'phone', type: 'tel', icon: 'smartphone', placeholder: '700 000000' },
          { label: 'Group', name: 'group', type: 'text', icon: 'group', placeholder: 'Enter your group' },
          { label: 'District', name: 'district', type: 'text', icon: 'location_on', placeholder: 'Enter your district' },
          { label: 'Location', name: 'location', type: 'text', icon: 'home', placeholder: 'Enter your residence location' },
        ].map((field, idx) => (
          <div
            key={field.name}
            className="flex flex-col gap-2 animate-in fade-in slide-in-from-bottom-2 duration-500"
            style={{ animationDelay: `${idx * 100}ms` }}
          >
            <label className="text-white text-sm font-semibold leading-normal ml-1">{field.label}</label>
            <div className="relative flex items-center">
              {field.name !== 'phone' && (
                <span className="absolute left-4 text-slate-500 material-symbols-outlined text-[20px]">{field.icon}</span>
              )}

              {field.name === 'phone' && (
                <div className="absolute left-0 top-0 bottom-0 flex items-center pl-4 pr-3 border-r border-white/10 z-10">
                  <span className="material-symbols-outlined text-slate-500 text-[20px] mr-2">public</span>
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="bg-transparent text-white font-bold text-sm focus:outline-none appearance-none cursor-pointer min-w-[50px] outline-none"
                  >
                    {COUNTRIES.map((country: { code: string }) => (
                      <option key={country.code} value={country.code} className="bg-surface-dark text-white">
                        {country.name} +{country.code}
                      </option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined text-slate-500 text-[14px]">arrow_drop_down</span>
                </div>
              )}

              <input
                name={field.name}
                type={field.type}
                className={`form-input w-full rounded-lg text-white placeholder:text-slate-500 focus:outline-0 focus:ring-2 focus:ring-primary/50 border-transparent bg-surface-dark h-10 ${field.name === 'phone' ? 'pl-36' : 'pl-12'} pr-4 text-base font-normal shadow-sm transition-all`}
                placeholder={field.placeholder}
                value={(formData as any)[field.name]}
                onChange={handleChange}
                disabled={loading || success}
                required
              />
            </div>
          </div>
        ))}

        <button
          type="submit"
          disabled={loading || success}
          className={`mt-4 flex w-full items-center justify-center rounded-xl h-14 transition-all active:scale-[0.98] shadow-[0_0_20px_rgba(19,236,164,0.1)] disabled:opacity-80 ${success ? 'bg-green-500 text-white' : 'bg-primary text-background-dark font-bold'
            }`}
        >
          {loading ? (
            <div className="size-6 border-2 border-[#0a1410] border-t-transparent rounded-full animate-spin"></div>
          ) : success ? (
            <div className="flex items-center gap-2 animate-in zoom-in-75 duration-300">
              <span className="material-symbols-outlined font-black text-[20px]">check_circle</span>
              <span className="font-bold">Welcome aboard!</span>
            </div>
          ) : (
            'Sign Up'
          )}
        </button>
      </form>

      <div className="mt-8 flex justify-center pb-4">
        <p className="text-slate-400 text-sm font-medium">
          Already a member? <Link to="/login" className="text-primary hover:text-primary/80 font-bold ml-1 hover:underline">Log In</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
