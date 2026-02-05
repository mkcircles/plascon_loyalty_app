import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const slides = [
    {
        id: 1,
        title: "Welcome to Plascon Heroes Club",
        description: "The ultimate loyalty program for Plascon painters. Join a community of professionals and get rewarded for your work.",
        // icon: "verified_user",
        color: "from-blue-500 to-cyan-400",
        image: "https://images.unsplash.com/photo-1652829069834-2c05031199c5?q=80&w=987&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" // Construction/Painting workers
    },
    {
        id: 2,
        title: "Buy & Earn",
        description: "Buy any Plascon paint, find the code on the lid, and enter it to instantly earn loyalty points.",
        // icon: "qr_code_scanner",
        color: "from-[#13eca4] to-emerald-600",
        image: "https://images.unsplash.com/photo-1717281234297-3def5ae3eee1?q=80&w=987&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" // Holding phone/Scanning
    },
    {
        id: 3,
        title: "Track Your Wallet",
        description: "Monitor your earnings in real-time. See your balance grow with every job you complete.",
        // icon: "account_balance_wallet",
        color: "from-purple-500 to-indigo-600",
        image: "https://images.unsplash.com/photo-1742900280861-32bed068938b?q=80&w=987&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" // Finance/Growth
    },
    {
        id: 4,
        title: "Get Rewards",
        description: "Withdraw your hard-earned cash directly to your mobile money. Fast and secure.",
        // icon: "payments",
        color: "from-orange-500 to-red-500",
        image: "https://images.unsplash.com/photo-1523536334348-b792b2c0fa41?q=80&w=955&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" // Payment/Success
    }
];

const Onboarding: React.FC = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const navigate = useNavigate();

    const handleNext = () => {
        if (currentSlide < slides.length - 1) {
            setCurrentSlide(curr => curr + 1);
        } else {
            handleComplete();
        }
    };

    const handleComplete = () => {
        localStorage.setItem('has_seen_onboarding', 'true');
        navigate('/login');
    };

    const handleSkip = () => {
        handleComplete();
    };

    return (
        <div className="flex flex-col h-screen bg-background-dark text-white relative overflow-hidden">

            {/* Dynamic Background Image */}
            {slides.map((slide, idx) => (
                <div
                    key={slide.id}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${currentSlide === idx ? 'opacity-100 z-0' : 'opacity-0 z-[-1]'
                        }`}
                >
                    <img
                        src={slide.image}
                        alt={slide.title}
                        className="w-full h-full object-cover"
                    />
                    {/* Dark Gradient Overlay for Readability */}
                    <div className={`absolute inset-0 bg-gradient-to-t from-background-dark via-background-dark/80 to-black/40`}></div>
                    <div className={`absolute inset-0 bg-gradient-to-br from-black/20 ${slide.color} mix-blend-overlay opacity-30`}></div>
                </div>
            ))}


            {/* Main Content Area */}
            <div className="flex-1 flex flex-col items-center justify-end px-8 relative z-10 pb-10">

                {/* Icon Container */}
                <div className="mb-8 relative animate-in zoom-in duration-500">
                    {/* Glow behind icon */}
                    <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-gradient-to-br blur-3xl opacity-60 transition-colors duration-500 ${slides[currentSlide].color}`}></div>

                    {/* Icon */}
                    {slides[currentSlide].icon && (
                        <div className="relative size-24 rounded-[28px] bg-white/10 border border-white/10 backdrop-blur-xl flex items-center justify-center shadow-2xl">
                            <span className="material-symbols-outlined text-[48px] text-white drop-shadow-md">
                                {slides[currentSlide].icon}
                            </span>
                        </div>
                    )}
                </div>

                {/* Text Content */}
                <div className="text-center space-y-4 max-w-sm">
                    <h2 key={`title-${currentSlide}`} className="text-3xl font-black tracking-tight text-white animate-in slide-in-from-bottom-4 fade-in duration-500">
                        {slides[currentSlide].title}
                    </h2>
                    <p key={`desc-${currentSlide}`} className="text-slate-300 text-lg leading-relaxed font-medium animate-in slide-in-from-bottom-2 fade-in duration-700 delay-100">
                        {slides[currentSlide].description}
                    </p>
                </div>

            </div>

            {/* Footer Controls */}
            <div className="p-8 pb-12 w-full relative z-10 flex flex-col gap-8">

                {/* Pagination Dots */}
                <div className="flex gap-2 justify-center">
                    {slides.map((_, idx) => (
                        <div
                            key={idx}
                            className={`h-2 rounded-full transition-all duration-300 ${currentSlide === idx ? 'w-8 bg-white' : 'w-2 bg-white/20'
                                }`}
                        ></div>
                    ))}
                </div>

                {/* Buttons */}
                <div className="flex flex-col gap-3">
                    <button
                        onClick={handleNext}
                        className="w-full py-4 rounded-xl bg-primary text-background-dark font-bold text-lg tracking-wide shadow-[0_0_20px_rgba(19,236,164,0.3)] active:scale-[0.98] transition-all hover:brightness-110"
                    >
                        {currentSlide === slides.length - 1 ? 'Get Started' : 'Next'}
                    </button>

                    {currentSlide !== slides.length - 1 && (
                        <button
                            onClick={handleSkip}
                            className="py-2 text-slate-500 font-semibold text-sm hover:text-white transition-colors"
                        >
                            Skip
                        </button>
                    )}
                </div>

            </div>
        </div>
    );
};

export default Onboarding;
