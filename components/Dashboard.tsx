import React, { useState } from 'react';
import { Diagram, Folder } from '../types';
import { Plus, Search, FolderPlus, FileCode, MoreHorizontal, Sparkles, Presentation, Lightbulb, Trash2, Edit2 } from 'lucide-react';

interface DashboardProps {
  diagrams: Diagram[];
  folders: Folder[];
  isPro: boolean;
  onOpenDiagram: (id: string) => void;
  onCreateDiagram: () => void;
  onCreateFolder: () => void;
  onDeleteDiagram: (id: string) => void;
  onUpgrade: () => void;
  onNewAIChat: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({
  diagrams,
  folders,
  isPro,
  onOpenDiagram,
  onCreateDiagram,
  onCreateFolder,
  onDeleteDiagram,
  onUpgrade,
  onNewAIChat
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDiagrams = diagrams.filter(d =>
    d.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 h-full overflow-y-auto bg-slate-50">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4 flex-1">
          <h1 className="text-xl font-bold text-slate-800">Dashboard</h1>
          <div className="relative max-w-md w-full hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search diagrams..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-100 border-transparent focus:bg-white border focus:border-indigo-500 rounded-lg text-sm transition-all outline-none"
            />
          </div>
        </div>
        <div className="flex items-center gap-3">

        </div>
      </header>

      <div className="p-8 max-w-7xl mx-auto space-y-8">

        {/* Quick Actions */}
        <div>
          <div className="flex flex-wrap gap-4">
            <ActionButton
              icon={<Sparkles className="w-5 h-5 text-indigo-600" />}
              label="New AI chat"
              onClick={onNewAIChat}
              bgColor="bg-indigo-50"
            />
            <ActionButton
              icon={<FileCode className="w-5 h-5 text-pink-600" />}
              label="New diagram"
              onClick={onCreateDiagram}
              bgColor="bg-pink-50"
            />

            <ActionButton
              icon={<Lightbulb className="w-5 h-5 text-amber-600" />}
              label="Inspiration"
              onClick={() => window.open('https://mermaid.js.org/intro/', '_blank')}
              bgColor="bg-amber-50"
            />
          </div>
        </div>

        {/* Folders (Simple List for now) */}


        {/* Recent Diagrams */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-800">Recent</h2>

          {filteredDiagrams.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
              <FileCode className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-slate-900 font-medium mb-1">No diagrams yet</h3>
              <p className="text-slate-500 text-sm mb-4">Create your first diagram to get started</p>
              <button
                onClick={onCreateDiagram}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
              >
                Create Diagram
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredDiagrams.map((diagram) => (
                <div
                  key={diagram.id}
                  onClick={() => onOpenDiagram(diagram.id)}
                  className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer flex flex-col"
                >
                  {/* Thumbnail Placeholder */}
                  <div className="h-40 bg-slate-100 relative flex items-center justify-center overflow-hidden p-4">
                    {/* Abstract visual representation of a diagram */}
                    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px]"></div>
                    <div className="flex flex-col items-center gap-2 opacity-40 group-hover:opacity-60 transition-opacity">
                      <div className="flex gap-4">
                        <div className="w-12 h-8 border-2 border-slate-400 rounded bg-white"></div>
                        <div className="w-12 h-8 border-2 border-slate-400 rounded bg-white"></div>
                      </div>
                      <div className="h-6 w-0.5 bg-slate-400"></div>
                      <div className="w-8 h-8 rotate-45 border-2 border-slate-400 bg-white"></div>
                    </div>
                  </div>

                  <div className="p-4 flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-900 mb-1 truncate pr-2">{diagram.title}</h3>
                      <p className="text-xs text-slate-500">
                        Edited {new Date(diagram.lastModified).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="relative" onClick={(e) => e.stopPropagation()}>
                      <button className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 group-hover/btn:opacity-100">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                      {/* Simple delete trigger for now - could be a dropdown */}
                      <div className="absolute right-0 top-full mt-1 hidden group-hover:block bg-white shadow-xl border border-slate-100 rounded-lg p-1 z-20 w-24">
                        <button
                          onClick={(e) => { e.stopPropagation(); onDeleteDiagram(diagram.id); }}
                          className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded flex items-center gap-2"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

const ActionButton: React.FC<{ icon: React.ReactNode; label: string; onClick: () => void; bgColor: string }> = ({ icon, label, onClick, bgColor }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 pl-4 pr-6 py-3 rounded-xl ${bgColor} hover:brightness-95 transition-all shadow-sm border border-transparent hover:border-black/5`}
  >
    <div className="bg-white p-2 rounded-lg shadow-sm">
      {icon}
    </div>
    <span className="font-semibold text-slate-700 text-sm">{label}</span>
  </button>
);

export default Dashboard;