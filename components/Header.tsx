import React, { useState, useRef, useEffect } from 'react';
import { Download, Share2, Crown, Menu, MessageSquare, FileText, Clock, ChevronLeft } from 'lucide-react';
import { DiagramTheme } from '../types';

interface HeaderProps {
  theme: DiagramTheme;
  setTheme: (t: DiagramTheme) => void;
  onExport: (format: 'svg' | 'png') => void;
  onSave: () => void;
  fileName: string;
  setFileName: (name: string) => void;
  isPro: boolean;
  onUpgradeClick: () => void;
  onBack: () => void;
  onUndo: () => void;
}

const Header: React.FC<HeaderProps> = ({
  theme,
  setTheme,
  onExport,
  onSave,
  fileName,
  setFileName,
  isPro,
  onUpgradeClick,
  onBack,
  onUndo
}) => {
  const [isExportOpen, setIsExportOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(event.target as Node)) {
        setIsExportOpen(false);
      }
    };

    if (isExportOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isExportOpen]);

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 shadow-sm z-30 relative">
      {/* Left: Logo & Breadcrumbs */}
      <div className="flex items-center gap-4 overflow-hidden">
        <div className="flex items-center gap-3">
          <button className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-md" onClick={onBack}>
            <Menu className="w-5 h-5" />
          </button>
          <div
            className="w-8 h-8 bg-pink-600 rounded-lg flex items-center justify-center text-white font-bold text-sm cursor-pointer hover:opacity-90 transition-opacity"
            onClick={onBack}
          >
            M
          </div>
        </div>

        <div className="h-5 w-px bg-slate-300 hidden sm:block"></div>

        <div className="flex items-center text-sm whitespace-nowrap overflow-hidden text-ellipsis">
          <span className="text-slate-500 hover:text-indigo-600 cursor-pointer hidden sm:inline" onClick={onBack}>Projects</span>
          <span className="text-slate-300 mx-2 hidden sm:inline">/</span>
          <span className="text-indigo-600 font-medium hidden sm:inline">Personal</span>
          <span className="text-slate-300 mx-2">/</span>
          <input
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            onBlur={onSave}
            className="font-medium text-slate-900 bg-transparent border-none focus:ring-0 focus:outline-none p-0 w-48 hover:text-slate-700 transition-colors"
            placeholder="Untitled Diagram"
          />
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 sm:gap-3">

        {/* Icons */}
        <div className="flex items-center gap-1 text-slate-400 border-r border-slate-200 pr-3 mr-1 hidden md:flex">

          <button
            onClick={() => window.open('https://mermaid.js.org/intro/', '_blank')}
            className="p-2 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
            title="View Mermaid Docs"
          >
            <FileText className="w-5 h-5" />
          </button>
          <button
            onClick={onUndo}
            className="p-2 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
            title="Undo (History)"
          >
            <Clock className="w-5 h-5" />
          </button>
        </div>

        <div className="relative" ref={exportRef}>
          <button
            onClick={() => setIsExportOpen(!isExportOpen)}
            className="bg-indigo-100 text-indigo-700 hover:bg-indigo-200 px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
          >
            Export
          </button>

          {isExportOpen && (
            <div className="absolute right-0 top-full mt-2 w-40 bg-white rounded-lg shadow-xl border border-slate-100 py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Download as</div>
              <button
                onClick={() => { onExport('svg'); setIsExportOpen(false); }}
                className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
              >
                SVG Image
              </button>
              <button
                onClick={() => { onExport('png'); setIsExportOpen(false); }}
                className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
              >
                PNG Image
              </button>
            </div>
          )}
        </div>


      </div>
    </header>
  );
};

export default Header;