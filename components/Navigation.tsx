
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const Navigation: React.FC = () => {
  // Fix: Use useLocation hook to determine active route for icon styling
  const location = useLocation();

  const handleInvite = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Join Plascon Heroes Club',
          text: 'Use my invite code to join Plascon Heroes Club and earn rewards!',
          url: 'https://lumina-app.com/invite', // Placeholder URL
        });
      } else {
        // Fallback for browsers/environments that don't support share
        console.log('Web Share API not supported');
        // Optionally copy to clipboard or show modal
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const navItems = [
    { type: 'link', to: '/', icon: 'dashboard', label: 'Home' },
    { type: 'link', to: '/withdrawals', icon: 'payments', label: 'Wallet' },
    { type: 'link', to: '/color-tool', icon: 'palette', label: 'Colors' },
    { type: 'link', to: '/history', icon: 'history', label: 'History' },
    { type: 'button', onClick: handleInvite, icon: 'share', label: 'Invite' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-background-dark/95 backdrop-blur-md border-t border-white/5 pb-8 pt-2 px-6 z-50">
      <div className="flex items-center justify-between">
        {navItems.map((item, index) => (
          item.type === 'link' ? (
            <NavLink
              key={item.to}
              to={item.to!}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 p-2 transition-all duration-200 ${isActive ? 'text-primary' : 'text-slate-400 hover:text-white'
                }`
              }
            >
              <span className={`material-symbols-outlined text-[26px] ${location.pathname === item.to ? 'filled-icon' : ''}`}>
                {item.icon}
              </span>
              <span className="text-[10px] font-bold">{item.label}</span>
            </NavLink>
          ) : (
            <button
              key={`action-${index}`}
              onClick={item.onClick}
              className="flex flex-col items-center gap-1 p-2 transition-all duration-200 text-slate-400 hover:text-white active:text-primary"
            >
              <span className="material-symbols-outlined text-[26px]">
                {item.icon}
              </span>
              <span className="text-[10px] font-bold">{item.label}</span>
            </button>
          )
        ))}
      </div>
    </nav>
  );
};

export default Navigation;
