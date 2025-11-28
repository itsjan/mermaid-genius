import React, { useRef, useState } from 'react';
import { Snippet } from '../types';
import { SNIPPETS } from '../constants';
import { Plus, Code2, BookOpen, PanelLeftClose, Sparkles } from 'lucide-react';

interface CodeEditorProps {
  code: string;
  onChange: (val: string) => void;
  error: string | null;
  isPro: boolean;
  onGenerateClick: () => void;
  onMinimize: () => void;
  autoUpdate: boolean;
  onToggleAutoUpdate: () => void;
  onFix: (showChanges: boolean) => void;
  isFixing: boolean;
}

const CodeEditor: React.FC<CodeEditorProps> = ({
  code,
  onChange,
  error,
  isPro,
  onGenerateClick,
  onMinimize,
  autoUpdate,
  onToggleAutoUpdate,
  onFix,
  isFixing
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const [showCodeChanges, setShowCodeChanges] = useState(true);

  const handleSnippetClick = (snippetCode: string) => {
    if (!textareaRef.current) return;

    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    const text = textareaRef.current.value;

    const before = text.substring(0, start);
    const after = text.substring(end, text.length);

    const prefix = start > 0 && text[start - 1] !== '\n' ? '\n' : '';
    const newText = before + prefix + snippetCode + after;

    onChange(newText);
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 10);
  };

  const handleScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const lineCount = code.split('\n').length;
  const lines = Array.from({ length: Math.max(1, lineCount) }, (_, i) => i + 1);

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Top Chrome */}
      <div className="h-12 border-b border-slate-200 bg-slate-50 flex items-center justify-between px-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-2 py-1 rounded bg-white border border-slate-200 text-xs font-medium text-slate-700">
            <Code2 className="w-3 h-3" /> Code
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={onToggleAutoUpdate}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className={`w-8 h-4 rounded-full relative cursor-pointer transition-colors ${autoUpdate ? 'bg-indigo-600' : 'bg-slate-300'}`}>
              <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${autoUpdate ? 'right-0.5' : 'left-0.5'}`}></div>
            </div>
            <span className="text-xs font-medium text-slate-600">Auto-Update</span>
          </button>
          <div className="h-4 w-px bg-slate-300"></div>
          <button
            onClick={() => window.open('https://mermaid.js.org/intro/', '_blank')}
            className="flex items-center gap-1 text-slate-500 hover:text-slate-900 text-xs font-medium"
          >
            <BookOpen className="w-3 h-3" /> Docs
          </button>
          <div className="h-4 w-px bg-slate-300"></div>
          <button onClick={onMinimize} className="text-slate-400 hover:text-slate-600">
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1 relative flex overflow-hidden">
        <div
          ref={lineNumbersRef}
          className="flex-shrink-0 w-10 bg-slate-50/50 text-slate-400 font-mono text-xs text-right pt-4 pr-3 pb-4 select-none overflow-hidden leading-6"
          aria-hidden="true"
        >
          {lines.map(line => (
            <div key={line}>{line}</div>
          ))}
        </div>

        <textarea
          ref={textareaRef}
          value={code}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          className="flex-1 w-full h-full p-4 pl-2 font-mono text-sm bg-white text-slate-800 focus:outline-none resize-none leading-6 whitespace-pre"
          spellCheck={false}
          placeholder="Enter Mermaid syntax here..."
        />

        {/* Error & AI Fix Panel */}
        {error && (
          <div className="absolute bottom-0 left-0 right-0 z-20 animate-in slide-in-from-bottom-2 duration-300 flex flex-col shadow-[0_-8px_30px_rgba(0,0,0,0.12)]">
            {/* Credits Header */}
            <div className="bg-indigo-50 border-t border-indigo-100 px-4 py-2 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 text-xs text-slate-600">
              </div>
              <div className="flex items-center gap-2 cursor-pointer" onClick={() => setShowCodeChanges(!showCodeChanges)}>
                <span className="text-xs font-medium text-slate-500">Show code changes</span>
                <button
                  className={`w-9 h-5 rounded-full relative transition-colors focus:outline-none ${showCodeChanges ? 'bg-indigo-600' : 'bg-slate-300'}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${showCodeChanges ? 'right-0.5' : 'left-0.5'}`}></div>
                </button>
              </div>
            </div>

            {/* Error Content */}
            <div className="bg-white/95 backdrop-blur p-4 border-t border-slate-100">
              <div className="font-mono text-xs text-slate-700 mb-4 max-h-32 overflow-y-auto whitespace-pre-wrap bg-red-50 p-3 rounded border border-red-100 leading-relaxed">
                <strong className="text-red-600 block mb-1">Error:</strong>
                {error}
              </div>

              {/* AI Fix Banner */}
              <div className="bg-slate-900 rounded-lg p-1.5 flex items-center justify-between pl-4 pr-1.5 shadow-sm">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-white">Need help fixing syntax errors?</span>
                </div>
                <button
                  onClick={() => onFix(showCodeChanges)}
                  disabled={isFixing}
                  className="bg-indigo-50 hover:bg-white text-indigo-700 px-4 py-2 rounded-md text-xs font-bold transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-wait shadow-sm hover:shadow"
                >
                  {isFixing ? (
                    <>
                      <div className="w-3 h-3 border-2 border-indigo-700 border-t-transparent rounded-full animate-spin"></div>
                      Fixing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 fill-indigo-700" />
                      Fix with AI
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Snippets */}
      <div className="h-12 border-t border-slate-200 bg-white flex items-center px-4 gap-2 overflow-x-auto no-scrollbar whitespace-nowrap flex-shrink-0 z-30 relative">
        <span className="text-xs font-bold text-slate-900 mr-2 flex items-center gap-1">
          [ ] Snippets
        </span>
        {SNIPPETS.map((snippet) => (
          <button
            key={snippet.label}
            onClick={() => handleSnippetClick(snippet.code)}
            className="px-2 py-1 hover:bg-slate-100 text-indigo-600 text-xs font-medium rounded transition-colors flex items-center gap-1"
          >
            {snippet.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CodeEditor;