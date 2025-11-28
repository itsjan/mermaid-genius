import React, { useEffect, useRef, useState, useCallback } from 'react';
import mermaid from 'mermaid';
import { DiagramTheme } from '../types';
import { AVAILABLE_FONTS } from '../constants';
import { ZoomIn, ZoomOut, RotateCcw, Hand, MousePointer2, Image as ImageIcon, Sparkles, LayoutTemplate, Move, Maximize, Type, Palette, ArrowDown, ArrowRight, ArrowUp, ArrowLeft, Check } from 'lucide-react';

interface DiagramPreviewProps {
  code: string;
  theme: DiagramTheme;
  setTheme: (theme: DiagramTheme) => void;
  font: string;
  setFont: (font: string) => void;
  onError: (error: string | null) => void;
  onFix: () => void;
  onGenerateClick: () => void;
  autoUpdate: boolean;
  onLayoutChange: (direction: string) => void;
  onAutoLayout: () => void;
  onExport: () => void;
}

const DiagramPreview: React.FC<DiagramPreviewProps> = ({ 
    code, 
    theme, 
    setTheme,
    font,
    setFont,
    onError, 
    onFix, 
    onGenerateClick, 
    autoUpdate,
    onLayoutChange,
    onAutoLayout,
    onExport
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [isDrag, setIsDrag] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragStart = useRef({ x: 0, y: 0 });
  const [isHandMode, setIsHandMode] = useState(true);
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const [isFontMenuOpen, setIsFontMenuOpen] = useState(false);

  const renderDiagram = useCallback(async () => {
    if (!containerRef.current || !autoUpdate) return;
    onError(null);

    try {
      mermaid.initialize({
        startOnLoad: false,
        theme: theme,
        securityLevel: 'loose',
        fontFamily: font,
      });

      const id = `mermaid-${Date.now()}`;
      await mermaid.parse(code);
      const { svg } = await mermaid.render(id, code);
      
      if (containerRef.current) {
        containerRef.current.innerHTML = svg;
        const svgElement = containerRef.current.querySelector('svg');
        if (svgElement) {
          svgElement.style.height = '100%';
          svgElement.style.maxWidth = '100%';
          svgElement.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        }
      }
    } catch (error: any) {
      let msg = "Syntax Error";
      if (error instanceof Error) msg = error.message;
      onError(msg);
    }
  }, [code, theme, font, onError, autoUpdate]);

  useEffect(() => {
    const timeoutId = setTimeout(() => renderDiagram(), 500);
    return () => clearTimeout(timeoutId);
  }, [renderDiagram]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isHandMode) return;
    setIsDrag(true);
    dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDrag) return;
    setPan({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y
    });
  };

  const handleMouseUp = () => setIsDrag(false);
  const resetView = () => { setZoom(1); setPan({ x: 0, y: 0 }); };
  
  const toggleFullscreen = () => {
      if (!document.fullscreenElement) {
          wrapperRef.current?.requestFullscreen();
      } else {
          document.exitFullscreen();
      }
  };

  return (
    <div ref={wrapperRef} className="flex-1 h-full bg-slate-50 relative overflow-hidden flex flex-col group">
      
      {/* Dot Grid Background */}
      <div className="absolute inset-0 opacity-[0.4] pointer-events-none" 
           style={{ 
             backgroundImage: 'radial-gradient(#cbd5e1 1.5px, transparent 1.5px)', 
             backgroundSize: '24px 24px' 
           }}
      ></div>

      {/* --- Floating Toolbars --- */}

      {/* Top Left: Tools */}
      <div className="absolute top-4 left-4 z-10 flex items-center bg-white rounded-lg shadow-md border border-slate-200 p-1">
        <button 
          onClick={() => setIsHandMode(true)}
          className={`p-2 rounded-md transition-colors ${isHandMode ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`} 
          title="Hand Tool (Pan)"
        >
          <Hand className="w-5 h-5" />
        </button>
         <button 
          onClick={() => setIsHandMode(false)}
          className={`p-2 rounded-md transition-colors ${!isHandMode ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50'}`} 
          title="Pointer Tool (Select Text)"
        >
          <MousePointer2 className="w-5 h-5" />
        </button>
        <div className="w-px h-5 bg-slate-200 mx-1"></div>
        
        {/* Theme Dropdown */}
        <div className="relative">
            <button 
                onClick={() => { setIsThemeMenuOpen(!isThemeMenuOpen); setIsFontMenuOpen(false); }}
                className="p-2 rounded-md text-slate-500 hover:bg-slate-50 hover:text-indigo-600" 
                title="Change Theme"
            >
            <Palette className="w-5 h-5" />
            </button>
            {isThemeMenuOpen && (
                <div className="absolute left-0 top-full mt-2 w-40 bg-white rounded-lg shadow-xl border border-slate-100 py-1 z-50">
                    <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Theme</div>
                    {(Object.values(DiagramTheme) as DiagramTheme[]).map(t => (
                        <button
                            key={t}
                            onClick={() => { setTheme(t); setIsThemeMenuOpen(false); }}
                            className={`block w-full text-left px-3 py-2 text-xs capitalize flex items-center justify-between ${theme === t ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
                        >
                            {t}
                            {theme === t && <Check className="w-3 h-3" />}
                        </button>
                    ))}
                </div>
            )}
        </div>

        {/* Font Dropdown */}
        <div className="relative">
            <button 
                onClick={() => { setIsFontMenuOpen(!isFontMenuOpen); setIsThemeMenuOpen(false); }}
                className="p-2 rounded-md text-slate-500 hover:bg-slate-50 hover:text-indigo-600" 
                title="Change Font"
            >
            <Type className="w-5 h-5" />
            </button>
            {isFontMenuOpen && (
                <div className="absolute left-0 top-full mt-2 w-48 bg-white rounded-lg shadow-xl border border-slate-100 py-1 z-50">
                     <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Font Family</div>
                    {AVAILABLE_FONTS.map(f => (
                        <button
                            key={f.value}
                            onClick={() => { setFont(f.value); setIsFontMenuOpen(false); }}
                            className={`block w-full text-left px-3 py-2 text-xs flex items-center justify-between ${font === f.value ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
                            style={{ fontFamily: f.value }}
                        >
                            {f.label}
                            {font === f.value && <Check className="w-3 h-3" />}
                        </button>
                    ))}
                </div>
            )}
        </div>

        <button onClick={onExport} className="p-2 rounded-md text-slate-500 hover:bg-slate-50 hover:text-indigo-600" title="Quick Export PNG">
          <ImageIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Top Center: Layouts */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center bg-white rounded-lg shadow-md border border-slate-200 p-1 gap-1">
        <button onClick={() => onLayoutChange('TD')} className="p-2 rounded-md text-slate-500 hover:bg-slate-50 hover:text-indigo-600" title="Top Down">
          <ArrowDown className="w-5 h-5" />
        </button>
        <button onClick={() => onLayoutChange('LR')} className="p-2 rounded-md text-slate-500 hover:bg-slate-50 hover:text-indigo-600" title="Left Right">
           <ArrowRight className="w-5 h-5" />
        </button>
         <button onClick={() => onLayoutChange('BT')} className="p-2 rounded-md text-slate-500 hover:bg-slate-50 hover:text-indigo-600" title="Bottom Up">
           <ArrowUp className="w-5 h-5" />
        </button>
        <button onClick={() => onLayoutChange('RL')} className="p-2 rounded-md text-slate-500 hover:bg-slate-50 hover:text-indigo-600" title="Right Left">
           <ArrowLeft className="w-5 h-5" />
        </button>
      </div>

      {/* Top Right: Auto Layout */}
      <div className="absolute top-4 right-4 z-10 flex items-center bg-white rounded-lg shadow-md border border-slate-200 p-1 px-3 gap-3">
        <button onClick={onAutoLayout} className="flex items-center gap-3 group/auto hover:opacity-80 transition-opacity">
            <div className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${autoUpdate ? 'bg-indigo-500' : 'bg-slate-300'}`}>
                <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${autoUpdate ? 'left-5.5' : 'left-0.5'}`}></div>
            </div>
            <span className="text-sm font-medium text-slate-600">Auto-Layout</span>
            <div className="w-px h-5 bg-slate-200"></div>
            <LayoutTemplate className="w-5 h-5 text-slate-500 group-hover/auto:text-indigo-600" />
        </button>
      </div>

      {/* Bottom Left: AI */}
      <div className="absolute bottom-4 left-4 z-10">
        <button 
            onClick={onGenerateClick}
            className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-3 rounded-xl shadow-sm border border-indigo-100 font-semibold transition-colors"
        >
            <Sparkles className="w-5 h-5" />
            Use AI
        </button>
      </div>

      {/* Bottom Right: Zoom */}
      <div className="absolute bottom-4 right-4 z-10 flex items-center bg-white rounded-lg shadow-md border border-slate-200 p-1">
        <button onClick={resetView} className="p-2 hover:bg-slate-50 rounded text-slate-600" title="Reset View">
          <RotateCcw className="w-4 h-4" />
        </button>
        <button onClick={() => setZoom(z => Math.max(z - 0.1, 0.1))} className="p-2 hover:bg-slate-50 rounded text-slate-600" title="Zoom Out">
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="text-xs font-mono w-12 text-center text-slate-400">{Math.round(zoom * 100)}%</span>
        <button onClick={() => setZoom(z => Math.min(z + 0.1, 3))} className="p-2 hover:bg-slate-50 rounded text-slate-600" title="Zoom In">
          <ZoomIn className="w-4 h-4" />
        </button>
        <div className="w-px h-5 bg-slate-200 mx-1"></div>
        <button onClick={toggleFullscreen} className="p-2 hover:bg-slate-50 rounded text-slate-600" title="Fullscreen">
            <Maximize className="w-4 h-4" />
        </button>
      </div>


      {/* Canvas Area */}
      <div 
        className={`flex-1 w-full h-full flex items-center justify-center ${isHandMode ? 'cursor-grab active:cursor-grabbing' : 'cursor-default select-text'}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div
          id="mermaid-preview-container"
          ref={containerRef}
          className={`${isHandMode ? 'pointer-events-none' : 'pointer-events-auto'}`}
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transition: isDrag ? 'none' : 'transform 0.1s ease-out',
            transformOrigin: 'center',
            width: '90%',
            height: '90%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        />
      </div>
    </div>
  );
};

export default DiagramPreview;