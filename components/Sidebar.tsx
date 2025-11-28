import React from 'react';
import { LayoutGrid, Home, Users, FolderOpen, Plus, Settings } from 'lucide-react';

interface SidebarProps {
  activeFolderId: string | null;
  onFolderSelect: (id: string | null) => void;
  isPro: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ activeFolderId, onFolderSelect, isPro }) => {
  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex-shrink-0 flex flex-col h-full">
      <div className="p-4 flex items-center gap-3 mb-4">
        <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold shadow-sm">
          M
        </div>
        <span className="font-bold text-slate-800 text-lg tracking-tight">MermaidGenius</span>
      </div>

      <div className="flex-1 overflow-y-auto px-3 space-y-6">
        {/* Main Nav */}
        <div className="space-y-1">
          <button
            onClick={() => onFolderSelect(null)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeFolderId === null ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-50'
              }`}
          >
            <LayoutGrid className="w-4 h-4" />
            Dashboard
          </button>
        </div>

        {/* Personal Section */}
        <div>
          <div className="space-y-1 pl-2">
            {/* This could map through actual folders if we wanted deeply nested nav */}
          </div>
        </div>


      </div>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-slate-100 space-y-2">
        <div className="bg-slate-50 rounded-xl p-3 flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-xs">
            JS
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">Jane Smith</p>
            <p className="text-xs text-slate-500 truncate">{isPro ? 'Pro Plan' : 'Free Plan'}</p>
          </div>

        </div>
      </div>
    </aside>
  );
};

export default Sidebar;