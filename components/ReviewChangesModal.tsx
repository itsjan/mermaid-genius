import React from 'react';
import { X, ArrowRight } from 'lucide-react';

interface ReviewChangesModalProps {
  isOpen: boolean;
  originalCode: string;
  newCode: string;
  onClose: () => void;
  onApply: () => void;
}

const ReviewChangesModal: React.FC<ReviewChangesModalProps> = ({
  isOpen,
  originalCode,
  newCode,
  onClose,
  onApply,
}) => {
  if (!isOpen) return null;

  const originalLines = originalCode.split('\n');
  const newLines = newCode.split('\n');
  const maxLines = Math.max(originalLines.length, newLines.length);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 md:p-8 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl h-[80vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200 ring-1 ring-black/5">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Review AI Changes</h2>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors rounded-lg p-1 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Column Headers */}
        <div className="flex border-b border-slate-200 bg-slate-50 shrink-0 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <div className="w-1/2 px-4 py-2 border-r border-slate-200">Original</div>
            <div className="w-1/2 px-4 py-2">Suggested Fix</div>
        </div>

        {/* Diff Content - synchronized scrolling via single container */}
        <div className="flex-1 overflow-y-auto font-mono text-xs leading-relaxed bg-white">
            {Array.from({ length: maxLines }).map((_, i) => {
                const originalLine = originalLines[i] !== undefined ? originalLines[i] : '';
                const newLine = newLines[i] !== undefined ? newLines[i] : '';
                
                // Simple difference detection
                // Ideally we'd use a diff lib, but visually flagging modified lines by index is a start
                const isDiff = originalLine !== newLine;
                
                return (
                    <div key={i} className="flex border-b border-slate-50 hover:bg-slate-50/50 group">
                        {/* Left Column (Original) */}
                        <div className={`w-1/2 border-r border-slate-200 flex ${isDiff ? 'bg-red-50/30' : ''}`}>
                            <div className="w-10 text-right pr-3 text-slate-300 select-none py-0.5 bg-slate-50/30 border-r border-slate-100 group-hover:bg-slate-100 transition-colors">
                                {originalLines[i] !== undefined ? i + 1 : ''}
                            </div>
                            <div className={`flex-1 px-3 py-0.5 whitespace-pre overflow-x-auto no-scrollbar ${isDiff ? 'text-red-900 bg-red-50/40' : 'text-slate-600'}`}>
                                {originalLine}
                            </div>
                        </div>

                        {/* Right Column (Suggested) */}
                        <div className={`w-1/2 flex ${isDiff ? 'bg-emerald-50/30' : ''}`}>
                            <div className="w-10 text-right pr-3 text-slate-300 select-none py-0.5 bg-slate-50/30 border-r border-slate-100 group-hover:bg-slate-100 transition-colors">
                                {newLines[i] !== undefined ? i + 1 : ''}
                            </div>
                            <div className={`flex-1 px-3 py-0.5 whitespace-pre overflow-x-auto no-scrollbar ${isDiff ? 'text-emerald-900 bg-emerald-50/40 font-medium' : 'text-slate-800'}`}>
                                {newLine}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          <div className="text-sm text-slate-500">
            No changes are saved until you apply.
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={onClose}
              className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-sm transition-colors"
            >
              Discard
            </button>
            <button 
              onClick={onApply}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-semibold shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2"
            >
              Apply Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewChangesModal;