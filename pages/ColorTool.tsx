
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { analyzeColorFromImage, visualizeColorInSpace } from '../services/geminiService';
import { ColorData } from '../types';

interface ColorToolProps {
  savedColors: ColorData[];
  onSaveColor: (color: ColorData) => void;
  onDeleteColor: (hex: string) => void;
}

type UITheme = 'dark' | 'light' | 'muted';

const ROOM_CONTEXTS = [
  { id: 'living-room', name: 'Living Room', icon: 'chair' },
  { id: 'bedroom', name: 'Bedroom', icon: 'bed' },
  { id: 'kitchen', name: 'Kitchen', icon: 'countertops' },
  { id: 'office', name: 'Home Office', icon: 'laptop_mac' },
  { id: 'exterior', name: 'House Exterior', icon: 'home' },
];

const TRENDY_COLORS: ColorData[] = [
  { hex: '#F78E69', name: 'Peach Fuzz', rgb: '247, 142, 105' },
  { hex: '#5B7A8C', name: 'Blue Nova', rgb: '91, 122, 140' },
  { hex: '#D4D8D1', name: 'Airy Blue', rgb: '212, 216, 209' },
  { hex: '#4A5335', name: 'Deep Forest', rgb: '74, 83, 53' },
  { hex: '#E2C391', name: 'Amber Glow', rgb: '226, 195, 145' },
  { hex: '#8E7662', name: 'Toasted Almond', rgb: '142, 118, 98' },
  { hex: '#7C7161', name: 'Natural Clay', rgb: '124, 113, 97' },
];

const ColorTool: React.FC<ColorToolProps> = ({ 
  savedColors, 
  onSaveColor, 
  onDeleteColor
}) => {
  const [mode, setMode] = useState<'palette' | 'camera' | 'visualizer'>('palette');
  const [theme, setTheme] = useState<UITheme>('dark');
  const [selectedColor, setSelectedColor] = useState<ColorData>({ hex: '#13eca4', name: 'Emerald Gem', rgb: '19, 236, 164' });
  const [scannerResults, setScannerResults] = useState<ColorData[]>([]);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({ message: '', visible: false });
  
  // HSL State for the manual adjustment
  const [h, setH] = useState(160);
  const [s, setS] = useState(79);
  const [l, setL] = useState(50);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isVisualizing, setIsVisualizing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [visualizedImage, setVisualizedImage] = useState<string | null>(null);
  const [selectedContext, setSelectedContext] = useState(ROOM_CONTEXTS[0]);
  const [analysisStatus, setAnalysisStatus] = useState('Extracting chromatic data...');

  // Camera Zoom State
  const [zoom, setZoom] = useState(1);
  const [zoomCapabilities, setZoomCapabilities] = useState<{ min: number; max: number; step: number } | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Memoized theme styles
  const themeStyles = useMemo(() => {
    const tint = `${selectedColor.hex}15`; 
    switch (theme) {
      case 'light':
        return {
          bg: 'bg-slate-50',
          text: 'text-slate-900',
          textMuted: 'text-slate-500',
          surface: 'bg-white shadow-sm border-slate-200',
          nav: 'bg-white/90 border-slate-200',
          input: 'bg-slate-100 border-transparent text-slate-900',
          tintOverlay: tint,
          accentText: 'text-primary-dark'
        };
      case 'muted':
        return {
          bg: 'bg-[#1a2b25]',
          text: 'text-[#e0e7e4]',
          textMuted: 'text-[#92c9b7]',
          surface: 'bg-[#213830] border-[#2d4d41]',
          nav: 'bg-[#1a2b25]/90 border-[#2d4d41]',
          input: 'bg-[#15241f] border-transparent text-white',
          tintOverlay: `${selectedColor.hex}08`,
          accentText: 'text-primary'
        };
      case 'dark':
      default:
        return {
          bg: 'bg-background-dark',
          text: 'text-white',
          textMuted: 'text-slate-400',
          surface: 'bg-surface-dark border-white/5',
          nav: 'bg-background-dark/95 border-white/5',
          input: 'bg-surface-dark border-white/5 text-white',
          tintOverlay: 'transparent',
          accentText: 'text-primary'
        };
    }
  }, [theme, selectedColor.hex]);

  useEffect(() => {
    const { h: newH, s: newS, l: newL } = rgbToHsl(selectedColor.rgb);
    setH(newH); setS(newS); setL(newL);
  }, [selectedColor.hex, selectedColor.rgb]);

  useEffect(() => {
    if (mode === 'camera') {
      startCamera();
    } else {
      stopCamera();
      setCapturedImage(null);
    }
    return () => stopCamera();
  }, [mode]);

  useEffect(() => {
    let interval: number;
    if (isAnalyzing || isVisualizing) {
      const messages = isVisualizing 
        ? ['Building 3D model...', 'Applying paint layers...', 'Calibrating lighting...', 'Finalizing render...']
        : ['Extracting chromatic data...', 'Analyzing light spectrum...', 'Matching color profiles...', 'Generating digital palette...'];
      let i = 0;
      interval = window.setInterval(() => {
        i = (i + 1) % messages.length;
        setAnalysisStatus(messages[i]);
      }, 1200);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing, isVisualizing]);

  const showFeedback = (message: string) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 2000);
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => showFeedback(`${label} copied!`));
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      
      const videoTrack = stream.getVideoTracks()[0];
      const capabilities = videoTrack.getCapabilities() as any;
      
      if (capabilities.zoom) {
        setZoomCapabilities({
          min: capabilities.zoom.min,
          max: capabilities.zoom.max,
          step: capabilities.zoom.step
        });
        setZoom(capabilities.zoom.min);
      } else {
        setZoomCapabilities(null);
      }

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch (err) { 
      console.error("Camera error:", err); 
      showFeedback("Could not access camera");
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setZoomCapabilities(null);
  };

  const handleZoomChange = async (value: number) => {
    setZoom(value);
    if (videoRef.current?.srcObject) {
      const track = (videoRef.current.srcObject as MediaStream).getVideoTracks()[0];
      try {
        await (track as any).applyConstraints({ advanced: [{ zoom: value }] });
      } catch (err) {
        console.error("Apply zoom failed:", err);
      }
    }
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current || isAnalyzing) return;
    const context = canvasRef.current.getContext('2d');
    if (!context) return;
    
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    context.drawImage(videoRef.current, 0, 0);
    
    const base64Full = canvasRef.current.toDataURL('image/jpeg');
    setCapturedImage(base64Full);
    setIsAnalyzing(true);
    
    try {
      const results = await analyzeColorFromImage(base64Full.split(',')[1]);
      setScannerResults(results);
      if (results.length > 0) setSelectedColor(results[0]);
      setMode('palette'); 
      setCapturedImage(null);
    } catch (err) { 
      console.error(err); 
      setCapturedImage(null);
      showFeedback("AI analysis failed. Try again.");
    } finally { 
      setIsAnalyzing(false); 
    }
  };

  const handleVisualize = async () => {
    setIsVisualizing(true); setVisualizedImage(null); setMode('visualizer');
    try {
      const result = await visualizeColorInSpace(selectedColor.name, selectedColor.hex, selectedContext.name);
      setVisualizedImage(result);
    } catch (err) { console.error(err); }
    finally { setIsVisualizing(false); }
  };

  const handleSave = () => {
    onSaveColor(selectedColor);
    showFeedback(`${selectedColor.name} saved to palette!`);
  };

  const rgbToHsl = (rgbStr: string) => {
    try {
      const [r, g, b] = rgbStr.replace(/[^\d,]/g, '').split(',').map(v => parseInt(v.trim()) / 255);
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h = 0, s, l = (max + min) / 2;
      if (max === min) h = s = 0;
      else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }
      return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
    } catch (e) { return { h: 0, s: 0, l: 0 }; }
  };

  const hslToHex = (h: number, s: number, l: number) => {
    l /= 100; const a = s * Math.min(l, 1 - l) / 100;
    const f = (n: number) => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
  };

  const updateHsl = (newH: number, newS: number, newL: number) => {
    setH(newH); setS(newS); setL(newL);
    const f = (n: number) => {
      const k = (n + newH / 30) % 12, a = (newS/100) * Math.min(newL/100, 1 - newL/100);
      const color = newL/100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      return Math.round(255 * color);
    };
    const rgb = `${f(0)}, ${f(8)}, ${f(4)}`;
    const hex = hslToHex(newH, newS, newL);
    setSelectedColor({ hex, rgb, name: 'Custom Tone' });
  };

  const isAlreadySaved = savedColors.some(c => c.hex.toLowerCase() === selectedColor.hex.toLowerCase());

  return (
    <div className={`flex flex-col flex-1 pb-24 overflow-y-auto no-scrollbar relative transition-colors duration-700 ${themeStyles.bg}`}>
      <div className="absolute inset-0 pointer-events-none transition-colors duration-1000" style={{ backgroundColor: themeStyles.tintOverlay }}></div>

      <header className={`flex items-center px-4 pt-6 pb-2 justify-between sticky top-0 z-20 transition-colors duration-500 ${themeStyles.nav}`}>
        <div className="size-10"></div>
        <h2 className={`text-lg font-bold tracking-tight ${themeStyles.text}`}>Color Lab</h2>
        <button 
          onClick={() => setShowThemePicker(!showThemePicker)}
          className={`flex size-10 items-center justify-center rounded-full transition-colors ${showThemePicker ? 'bg-primary text-background-dark' : `hover:bg-black/5 ${themeStyles.textMuted}`}`}
        >
          <span className="material-symbols-outlined text-[22px]">style</span>
        </button>

        {showThemePicker && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setShowThemePicker(false)}></div>
            <div className={`absolute top-14 right-4 p-3 rounded-2xl shadow-2xl z-40 border animate-in slide-in-from-top-2 duration-200 flex flex-col gap-2 ${themeStyles.surface}`}>
               <div className="flex gap-2">
                 {(['light', 'dark', 'muted'] as UITheme[]).map((t) => (
                   <button key={t} onClick={() => { setTheme(t); setShowThemePicker(false); }} className={`size-10 rounded-xl flex items-center justify-center transition-all ${theme === t ? 'bg-primary text-background-dark scale-105' : 'bg-black/5 hover:bg-black/10'}`}>
                     <span className={`material-symbols-outlined text-[20px] ${theme === t ? 'filled-icon' : ''}`}>
                       {t === 'light' ? 'light_mode' : t === 'muted' ? 'filter_vintage' : 'dark_mode'}
                     </span>
                   </button>
                 ))}
               </div>
            </div>
          </>
        )}
      </header>

      <div className={`px-4 py-3 sticky top-[56px] z-10 transition-colors duration-500 ${themeStyles.nav}`}>
        <div className={`flex h-12 w-full items-center justify-center rounded-xl p-1 border transition-colors ${themeStyles.surface}`}>
          <button onClick={() => setMode('palette')} className={`flex flex-1 h-full items-center justify-center rounded-lg transition-all duration-200 gap-1 text-[11px] font-bold ${mode === 'palette' ? `bg-primary text-background-dark shadow-sm` : themeStyles.textMuted}`}><span className="material-symbols-outlined text-[16px]">palette</span>Palette</button>
          <button onClick={() => setMode('camera')} className={`flex flex-1 h-full items-center justify-center rounded-lg transition-all duration-200 gap-1 text-[11px] font-bold ${mode === 'camera' ? `bg-primary text-background-dark shadow-sm` : themeStyles.textMuted}`}><span className="material-symbols-outlined text-[16px]">photo_camera</span>Scan</button>
          <button onClick={() => setMode('visualizer')} className={`flex flex-1 h-full items-center justify-center rounded-lg transition-all duration-200 gap-1 text-[11px] font-bold ${mode === 'visualizer' ? `bg-primary text-background-dark shadow-sm` : themeStyles.textMuted}`}><span className="material-symbols-outlined text-[16px]">architecture</span>AI</button>
        </div>
      </div>

      {mode === 'visualizer' ? (
        <div className="flex-1 flex flex-col p-4 animate-in fade-in duration-500">
           <div className="flex flex-col gap-4">
              <div className={`relative aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl group border transition-colors ${themeStyles.surface}`}>
                {isVisualizing ? (
                  <div className={`absolute inset-0 flex flex-col items-center justify-center gap-6 backdrop-blur-xl ${theme === 'light' ? 'bg-white/70' : 'bg-background-dark/80'}`}>
                    <div className="relative size-20"><div className="absolute inset-0 border-[3px] border-primary/20 rounded-full"></div><div className="absolute inset-0 border-[3px] border-primary border-t-transparent rounded-full animate-spin"></div><div className="absolute inset-0 flex items-center justify-center"><span className="material-symbols-outlined text-primary text-3xl animate-pulse">architecture</span></div></div>
                    <div className="text-center px-8"><p className={`text-sm font-bold tracking-widest uppercase mb-1 ${themeStyles.text}`}>AI Visualizer</p><p className="text-primary/70 text-xs font-medium animate-pulse">{analysisStatus}</p></div>
                  </div>
                ) : visualizedImage ? (
                  <><img src={visualizedImage} className="w-full h-full object-cover animate-in zoom-in-95 duration-1000" alt="Room" /><div className="absolute top-4 left-4 right-4 flex justify-between"><div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 flex items-center gap-2"><div className="size-3 rounded-full" style={{ backgroundColor: selectedColor.hex }}></div><span className="text-[10px] font-bold text-white uppercase tracking-wider">{selectedColor.name}</span></div></div></>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-slate-500"><span className="material-symbols-outlined text-6xl opacity-20">home_repair_service</span><p className="text-sm font-medium">Select a room context</p></div>
                )}
              </div>
              <div className={`rounded-2xl p-4 border transition-colors ${themeStyles.surface}`}>
                <h4 className={`text-[10px] font-bold uppercase mb-3 tracking-widest ${themeStyles.textMuted}`}>Select Space</h4>
                <div className="grid grid-cols-5 gap-2">{ROOM_CONTEXTS.map((context) => (<button key={context.id} onClick={() => setSelectedContext(context)} className={`flex flex-col items-center gap-2 p-2 rounded-xl transition-all ${selectedContext.id === context.id ? 'bg-primary text-background-dark' : `bg-black/5 ${themeStyles.textMuted}`} shadow-sm`}><span className="material-symbols-outlined text-[20px]">{context.icon}</span><span className="text-[8px] font-bold uppercase tracking-tighter truncate w-full text-center">{context.name}</span></button>))}</div>
              </div>
              <button onClick={handleVisualize} disabled={isVisualizing} className="w-full h-14 bg-primary text-background-dark rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all disabled:opacity-50"><span className="material-symbols-outlined">auto_awesome</span>Visualize Space</button>
           </div>
        </div>
      ) : mode === 'palette' ? (
        <div className="flex-1 flex flex-col p-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="relative w-full aspect-[16/10] rounded-2xl shadow-lg flex flex-col justify-end p-5 overflow-hidden group transition-all duration-300 mb-6">
            <div className="absolute inset-0 transition-colors duration-500" style={{ backgroundColor: selectedColor.hex }}></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none"></div>
            <div className="relative z-10 flex justify-between items-end">
              <div className="text-white flex-1">
                <h3 className="text-2xl font-bold tracking-tight mb-2">{selectedColor.name}</h3>
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold">
                  <button onClick={() => copyToClipboard(selectedColor.hex, 'HEX')} className="bg-black/40 backdrop-blur-md px-2 py-1 rounded-md uppercase border border-white/10 flex items-center gap-1 active:scale-95"><span>{selectedColor.hex}</span><span className="material-symbols-outlined text-[14px]">content_copy</span></button>
                  <button onClick={() => copyToClipboard(selectedColor.rgb, 'RGB')} className="bg-black/40 backdrop-blur-md px-2 py-1 rounded-md border border-white/10 flex items-center gap-1 active:scale-95"><span>RGB: {selectedColor.rgb}</span><span className="material-symbols-outlined text-[14px]">content_copy</span></button>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={handleVisualize} className="flex size-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-all active:scale-90 shadow-sm" title="Visualize"><span className="material-symbols-outlined">architecture</span></button>
                <button onClick={handleSave} disabled={isAlreadySaved} className={`flex size-12 items-center justify-center rounded-full transition-all active:scale-90 shadow-sm ${isAlreadySaved ? 'bg-primary text-background-dark' : 'bg-white/10 text-white hover:bg-white/20'}`}><span className="material-symbols-outlined filled-icon">{isAlreadySaved ? 'check' : 'bookmark_add'}</span></button>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {scannerResults.length > 0 && (
              <div className="px-1 animate-in slide-in-from-top-4 duration-500">
                <h4 className={`text-[10px] font-bold uppercase tracking-widest mb-3 ${themeStyles.textMuted}`}>Detected Tones</h4>
                <div className="flex gap-3">{scannerResults.map((color, idx) => (<button key={idx} onClick={() => setSelectedColor(color)} className={`flex-1 h-14 rounded-xl border-2 transition-all shadow-sm ${selectedColor.hex === color.hex ? 'border-primary scale-105' : 'border-transparent'}`} style={{ backgroundColor: color.hex }} />))}</div>
              </div>
            )}

            <div className="px-1 flex flex-col gap-4">
              <h4 className={`text-xs font-bold uppercase mb-1 tracking-widest ${themeStyles.textMuted}`}>Fine Tune Tone</h4>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className={`flex justify-between text-[10px] font-bold uppercase ${themeStyles.textMuted}`}><span>Hue</span><span className={themeStyles.text}>{h}°</span></div>
                  <input type="range" min="0" max="360" value={h} onChange={(e) => updateHsl(parseInt(e.target.value), s, l)} className="w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-cyan-500 via-blue-500 via-purple-500 to-red-500" />
                </div>
                <div className="space-y-2">
                  <div className={`flex justify-between text-[10px] font-bold uppercase ${themeStyles.textMuted}`}><span>Saturation</span><span className={themeStyles.text}>{s}%</span></div>
                  <div className="relative h-1.5 w-full rounded-lg overflow-hidden bg-slate-200">
                    <div className="absolute inset-0" style={{ background: `linear-gradient(to right, #808080, ${hslToHex(h, 100, 50)})` }}></div>
                    <input type="range" min="0" max="100" value={s} onChange={(e) => updateHsl(h, parseInt(e.target.value), l)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    <div className="absolute top-0 bottom-0 pointer-events-none bg-white w-[2px]" style={{ left: `${s}%` }}></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className={`flex justify-between text-[10px] font-bold uppercase ${themeStyles.textMuted}`}><span>Luminance</span><span className={themeStyles.text}>{l}%</span></div>
                  <div className={`relative h-1.5 w-full rounded-lg overflow-hidden border ${themeStyles.surface}`}>
                    <div className="absolute inset-0" style={{ background: `linear-gradient(to right, #000, ${hslToHex(h, s, 50)}, #fff)` }}></div>
                    <input type="range" min="0" max="100" value={l} onChange={(e) => updateHsl(h, s, parseInt(e.target.value))} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    <div className="absolute top-0 bottom-0 pointer-events-none bg-white w-[2px]" style={{ left: `${l}%` }}></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-1">
              <h4 className={`text-xs font-bold uppercase mb-3 tracking-widest ${themeStyles.textMuted}`}>Trending Tones</h4>
              <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                {TRENDY_COLORS.map((color) => (
                  <div key={color.hex} className="flex flex-col gap-2 shrink-0 group">
                    <button 
                      onClick={() => { setSelectedColor(color); showFeedback(`${color.name} selected`); }} 
                      className={`size-16 rounded-2xl border-2 transition-all ${selectedColor.hex === color.hex ? 'border-primary scale-105 shadow-md' : 'border-transparent opacity-80 hover:opacity-100'}`} 
                      style={{ backgroundColor: color.hex }} 
                    />
                    <span className={`text-[9px] font-bold text-center uppercase truncate w-16 ${themeStyles.textMuted}`}>{color.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-1">
              <h4 className={`text-xs font-bold uppercase mb-3 tracking-widest ${themeStyles.textMuted}`}>Saved Palette</h4>
              {savedColors.length === 0 ? (
                <div className={`py-8 rounded-2xl border border-dashed text-center ${themeStyles.surface}`}><p className={`text-xs ${themeStyles.textMuted}`}>No saved colors yet</p></div>
              ) : (
                <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                  {savedColors.map((color) => (
                    <div key={color.hex} className="flex flex-col gap-2 shrink-0 group">
                      <div className="relative">
                        <button onClick={() => { setSelectedColor(color); showFeedback(`${color.name} selected`); }} className={`size-16 rounded-2xl border-2 transition-all ${selectedColor.hex === color.hex ? 'border-primary scale-105 shadow-md' : 'border-transparent'}`} style={{ backgroundColor: color.hex }} />
                        <button onClick={() => onDeleteColor(color.hex)} className="absolute -top-1 -right-1 size-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100"><span className="material-symbols-outlined text-[12px] font-bold">close</span></button>
                      </div>
                      <span className={`text-[9px] font-bold text-center uppercase truncate w-16 ${themeStyles.textMuted}`}>{color.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col animate-in fade-in duration-500 bg-black relative">
          {capturedImage ? (
            <div className="w-full h-full relative overflow-hidden">
              <img src={capturedImage} className="w-full h-full object-cover blur-[2px] opacity-80" alt="S" />
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent animate-[scan_2s_ease-in-out_infinite]"></div>
            </div>
          ) : (
            <>
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              
              {zoomCapabilities && (
                <div className="absolute bottom-32 left-1/2 -translate-x-1/2 w-48 px-4 py-3 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
                  <span className="material-symbols-outlined text-white text-[20px] opacity-50">zoom_out</span>
                  <input 
                    type="range" 
                    min={zoomCapabilities.min} 
                    max={zoomCapabilities.max} 
                    step={zoomCapabilities.step} 
                    value={zoom} 
                    onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
                    className="flex-1 h-1.5 rounded-lg appearance-none cursor-pointer bg-white/20 accent-primary" 
                  />
                  <span className="material-symbols-outlined text-white text-[20px] opacity-50">zoom_in</span>
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-primary text-background-dark text-[9px] font-black px-2 py-0.5 rounded-md">
                    {zoom.toFixed(1)}x
                  </div>
                </div>
              )}
            </>
          )}

          <div className="absolute bottom-12 left-0 right-0 px-8 flex items-center justify-center gap-6">
            <button onClick={captureAndAnalyze} disabled={isAnalyzing} className={`group size-20 rounded-full border-[4px] border-white/20 flex items-center justify-center transition-all shadow-2xl ${isAnalyzing ? 'opacity-50' : 'active:scale-95'}`}>
              <div className={`size-16 rounded-full bg-white flex items-center justify-center ${isAnalyzing ? 'animate-pulse' : ''}`}>
                {isAnalyzing && <span className="material-symbols-outlined text-background-dark animate-spin">refresh</span>}
              </div>
            </button>
          </div>

          {isAnalyzing && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/60 backdrop-blur-xl px-8 py-6 rounded-[32px] flex flex-col items-center gap-4 border border-white/10 z-30">
              <div className="relative flex items-center justify-center">
                <div className="size-12 border-[4px] border-primary/20 rounded-full"></div>
                <div className="absolute size-12 border-[4px] border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
              <div className="text-center">
                <span className="text-white text-xs font-bold uppercase block mb-1">AI Analysis</span>
                <span className="text-primary/80 text-[10px] font-medium animate-pulse">{analysisStatus}</span>
              </div>
            </div>
          )}
          <style>{`@keyframes scan { 0% { top: 0%; } 50% { top: 100%; } 100% { top: 0%; } }`}</style>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
      
      <div className={`fixed bottom-28 left-1/2 -translate-x-1/2 z-[100] transition-all duration-300 pointer-events-none ${toast.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <div className="bg-primary text-background-dark px-4 py-2 rounded-full font-bold text-xs shadow-2xl flex items-center gap-2 border border-background-dark/10">
          <span className="material-symbols-outlined text-[16px] filled-icon">check_circle</span>
          {toast.message}
        </div>
      </div>
    </div>
  );
};

export default ColorTool;
