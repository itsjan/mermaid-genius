import React from 'react';
import { PanelLeftClose, PanelLeftOpen, FolderOpen, Settings, History, MessageSquare } from 'lucide-react';

interface EditorSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

const EditorSidebar: React.FC<EditorSidebarProps> = ({ isOpen, onToggle }) => {
  return (
    <div className="w-12 flex-shrink-0 bg-white border-r border-slate-200 flex flex-col items-center py-4 gap-4 z-20">
      <button
        onClick={onToggle}
        className={`p-2 rounded-lg transition-colors ${
          !isOpen ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
        }`}
        title={isOpen ? "Minimize Code" : "Expand Code"}
      >
        {isOpen ? <PanelLeftClose className="w-5 h-5" /> : <PanelLeftOpen className="w-5 h-5" />}
      </button>

      <div className="w-8 h-px bg-slate-100 my-1"></div>

      <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors" title="Files">
        <FolderOpen className="w-5 h-5" />
      </button>
      
      <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors" title="History">
        <History className="w-5 h-5" />
      </button>

      <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors" title="Comments">
        <MessageSquare className="w-5 h-5" />
      </button>

      <div className="flex-1"></div>

      <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors" title="Settings">
        <Settings className="w-5 h-5" />
      </button>
    </div>
  );
};

export default EditorSidebar;