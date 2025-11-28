import React, { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header';
import CodeEditor from './components/CodeEditor';
import DiagramPreview from './components/DiagramPreview';
import AIGenerateModal from './components/AIGenerateModal';
import ReviewChangesModal from './components/ReviewChangesModal';
import Dashboard from './components/Dashboard';
import Sidebar from './components/Sidebar';
import EditorSidebar from './components/EditorSidebar';
import { DiagramTheme, Diagram, Folder } from './types';
import { INITIAL_CODE } from './constants';
import { fixMermaidSyntax, generateMermaidCode } from './services/gemini';

const App: React.FC = () => {
  // App View State
  const [view, setView] = useState<'dashboard' | 'editor'>('dashboard');
  const [isEditorOpen, setIsEditorOpen] = useState(true);
  
  // Data State
  const [savedDiagrams, setSavedDiagrams] = useState<Diagram[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  
  // Editor State
  const [activeDiagramId, setActiveDiagramId] = useState<string | null>(null);
  const [code, setCode] = useState<string>(INITIAL_CODE);
  const [theme, setTheme] = useState<DiagramTheme>(DiagramTheme.Default);
  const [font, setFont] = useState<string>('Inter, sans-serif');
  const [fileName, setFileName] = useState('Untitled Diagram');
  const [error, setError] = useState<string | null>(null);
  const [isFixing, setIsFixing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [autoUpdate, setAutoUpdate] = useState(true);
  
  // AI Review State
  const [pendingFixedCode, setPendingFixedCode] = useState<string | null>(null);

  // History State
  const [history, setHistory] = useState<string[]>([]);
  const historyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  // Pro State
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);

  // --- Initialization ---
  useEffect(() => {
    const diagramsJson = localStorage.getItem('mermaid-diagrams');
    const foldersJson = localStorage.getItem('mermaid-folders');
    
    let loadedDiagrams: Diagram[] = [];
    if (diagramsJson) {
      try { loadedDiagrams = JSON.parse(diagramsJson); } catch (e) {}
    } else {
      const oldCode = localStorage.getItem('mermaid-code');
      if (oldCode) {
        const newDiagram: Diagram = {
          id: crypto.randomUUID(),
          title: localStorage.getItem('mermaid-filename') || 'Migrated Diagram',
          code: oldCode,
          theme: (localStorage.getItem('mermaid-theme') as DiagramTheme) || DiagramTheme.Default,
          font: 'Inter, sans-serif',
          lastModified: Date.now()
        };
        loadedDiagrams = [newDiagram];
        localStorage.setItem('mermaid-diagrams', JSON.stringify(loadedDiagrams));
      }
    }
    setSavedDiagrams(loadedDiagrams);
    if (foldersJson) setFolders(JSON.parse(foldersJson));
  }, []);

  const persistDiagrams = (diagrams: Diagram[]) => {
    setSavedDiagrams(diagrams);
    localStorage.setItem('mermaid-diagrams', JSON.stringify(diagrams));
  };

  const persistFolders = (newFolders: Folder[]) => {
    setFolders(newFolders);
    localStorage.setItem('mermaid-folders', JSON.stringify(newFolders));
  };

  // --- Actions ---
  
  // Handle Code Change with History Debounce
  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    
    if (historyTimeoutRef.current) {
      clearTimeout(historyTimeoutRef.current);
    }

    historyTimeoutRef.current = setTimeout(() => {
      setHistory(prev => {
        const newHistory = [...prev, newCode];
        return newHistory.slice(-20); // Keep last 20 states
      });
    }, 1000);
  };

  const handleUndo = () => {
    if (history.length > 0) {
      const previousCode = history[history.length - 2]; // Get second to last
      if (previousCode) {
        setCode(previousCode);
        setHistory(prev => prev.slice(0, -1));
      }
    }
  };

  const handleOpenDiagram = (id: string) => {
    const diagram = savedDiagrams.find(d => d.id === id);
    if (diagram) {
      setActiveDiagramId(diagram.id);
      setCode(diagram.code);
      setTheme(diagram.theme);
      setFont(diagram.font || 'Inter, sans-serif');
      setFileName(diagram.title);
      setHistory([diagram.code]); // Reset history for new session
      setView('editor');
      setIsEditorOpen(true);
    }
  };

  const handleCreateDiagram = () => {
    const newId = crypto.randomUUID();
    const newDiagram: Diagram = {
      id: newId,
      title: 'Untitled Diagram',
      code: INITIAL_CODE,
      theme: DiagramTheme.Default,
      font: 'Inter, sans-serif',
      lastModified: Date.now(),
      folderId: activeFolderId || undefined
    };
    persistDiagrams([...savedDiagrams, newDiagram]);
    handleOpenDiagram(newId);
  };

  const handleSave = () => {
    if (!activeDiagramId) return;
    const updated = savedDiagrams.map(d => 
      d.id === activeDiagramId 
        ? { ...d, code, theme, font, title: fileName, lastModified: Date.now() }
        : d
    );
    persistDiagrams(updated);
  };

  const handleBackToDashboard = () => {
    handleSave();
    setView('dashboard');
    setActiveDiagramId(null);
  };

  // Changes layout direction (e.g. TD to LR)
  const handleChangeDirection = (direction: string) => {
    // Regex to find standard graph/flowchart declarations
    const regex = /^(graph|flowchart)\s+(TD|TB|BT|RL|LR)/m;
    const match = code.match(regex);
    
    if (match) {
      const newCode = code.replace(regex, `$1 ${direction}`);
      handleCodeChange(newCode);
    } else {
      // If no match, try to prepend or user is using sequence/class diagram
      if (!code.includes('sequenceDiagram') && !code.includes('classDiagram')) {
         handleCodeChange(`graph ${direction}\n${code}`);
      } else {
        alert("Direction switching only works for Graph and Flowchart diagrams.");
      }
    }
  };

  const handleAutoFormat = () => {
    // Simple indentation fixer
    const lines = code.split('\n').map(line => line.trim());
    let indentLevel = 0;
    const formatted = lines.map(line => {
      if (line.startsWith('end') || line.startsWith('}')) indentLevel = Math.max(0, indentLevel - 1);
      const tabs = '  '.repeat(indentLevel);
      if (line.startsWith('subgraph') || line.endsWith('{')) indentLevel++;
      return tabs + line;
    }).join('\n');
    handleCodeChange(formatted);
  };

  const handleExport = useCallback((format: 'svg' | 'png') => {
    const container = document.getElementById('mermaid-preview-container');
    const svgElement = container?.querySelector('svg');
    
    if (!svgElement) {
        alert("Diagram not ready");
        return;
    }

    const clonedSvg = svgElement.cloneNode(true) as SVGElement;
    const bbox = svgElement.getBoundingClientRect();
    clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clonedSvg.setAttribute('width', bbox.width.toString());
    clonedSvg.setAttribute('height', bbox.height.toString());
    clonedSvg.style.backgroundColor = '#ffffff';
    
    // Ensure font is accessible for export if possible
    
    const svgData = new XMLSerializer().serializeToString(clonedSvg);
    const svgBase64 = btoa(unescape(encodeURIComponent(svgData)));
    const svgUrl = `data:image/svg+xml;base64,${svgBase64}`;

    if (format === 'svg') {
      const link = document.createElement('a');
      link.href = svgUrl;
      link.download = `${fileName.replace(/\s+/g, '_')}.svg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      const canvas = document.createElement('canvas');
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        canvas.width = bbox.width * 2; // 2x Resolution for better quality
        canvas.height = bbox.height * 2;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.scale(2, 2);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, bbox.width, bbox.height);
          ctx.drawImage(img, 0, 0, bbox.width, bbox.height);
          const pngUrl = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.href = pngUrl;
          link.download = `${fileName.replace(/\s+/g, '_')}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      };
      img.src = svgUrl;
    }
  }, [fileName]);

  const handleFix = async (showChanges: boolean) => {
    if (!error) {
      return;
    }
    setIsFixing(true);
    try {
      const fixedCode = await fixMermaidSyntax(code, error);
      
      if (showChanges) {
        setPendingFixedCode(fixedCode);
      } else {
        handleCodeChange(fixedCode);
      }
    } catch (err) {
      alert('Failed to fix');
    } finally {
      setIsFixing(false);
    }
  };

  const handleGenerate = async (prompt: string) => {
    setIsGenerating(true);
    try {
      const newCode = await generateMermaidCode(prompt);
      if (view === 'dashboard') {
         const newId = crypto.randomUUID();
         const newDiagram: Diagram = {
            id: newId,
            title: prompt.slice(0, 20),
            code: newCode,
            theme: DiagramTheme.Default,
            font: 'Inter, sans-serif',
            lastModified: Date.now(),
            folderId: activeFolderId || undefined
         };
         persistDiagrams([...savedDiagrams, newDiagram]);
         handleOpenDiagram(newId);
      } else {
        handleCodeChange(newCode);
      }
      setShowGenerateModal(false);
    } catch (err) {
      alert('Failed to generate');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans">
      <AIGenerateModal
        isOpen={showGenerateModal}
        onClose={() => setShowGenerateModal(false)}
        onGenerate={handleGenerate}
        isGenerating={isGenerating}
      />
      <ReviewChangesModal
        isOpen={!!pendingFixedCode}
        originalCode={code}
        newCode={pendingFixedCode || ''}
        onClose={() => setPendingFixedCode(null)}
        onApply={() => {
            if (pendingFixedCode) {
                handleCodeChange(pendingFixedCode);
                setPendingFixedCode(null);
            }
        }}
      />

      {view === 'dashboard' ? (
        <>
          <Sidebar activeFolderId={activeFolderId} onFolderSelect={setActiveFolderId} isPro={true} />
          <Dashboard 
            diagrams={activeFolderId ? savedDiagrams.filter(d => d.folderId === activeFolderId) : savedDiagrams}
            folders={folders}
            isPro={true}
            onOpenDiagram={handleOpenDiagram}
            onCreateDiagram={handleCreateDiagram}
            onCreateFolder={() => {
              const name = prompt('Folder name:');
              if(name) persistFolders([...folders, { id: crypto.randomUUID(), name }]);
            }}
            onDeleteDiagram={(id) => {
               if(window.confirm('Delete?')) persistDiagrams(savedDiagrams.filter(d => d.id !== id));
            }}
            onUpgrade={() => {}}
            onNewAIChat={() => setShowGenerateModal(true)}
          />
        </>
      ) : (
        <div className="flex flex-col w-full h-full">
          <Header 
            theme={theme}
            setTheme={setTheme}
            onExport={handleExport}
            onSave={handleSave}
            fileName={fileName}
            setFileName={setFileName}
            isPro={true}
            onUpgradeClick={() => {}}
            onBack={handleBackToDashboard}
            onUndo={handleUndo}
          />
          
          <div className="flex-1 flex overflow-hidden relative">
            <EditorSidebar isOpen={isEditorOpen} onToggle={() => setIsEditorOpen(!isEditorOpen)} />
            
            <div className={`${isEditorOpen ? 'w-[480px]' : 'w-0'} transition-all duration-300 ease-in-out overflow-hidden flex-shrink-0 border-r border-slate-200 bg-white`}>
              <div className="w-[480px] h-full">
                <CodeEditor 
                  code={code} 
                  onChange={handleCodeChange} 
                  error={error}
                  isPro={true}
                  autoUpdate={autoUpdate}
                  onToggleAutoUpdate={() => setAutoUpdate(!autoUpdate)}
                  onGenerateClick={() => setShowGenerateModal(true)}
                  onMinimize={() => setIsEditorOpen(false)}
                  onFix={handleFix}
                  isFixing={isFixing}
                />
              </div>
            </div>

            <div className="flex-1 bg-slate-50 relative min-w-0">
              <DiagramPreview 
                code={code} 
                theme={theme} 
                setTheme={setTheme}
                font={font}
                setFont={setFont}
                onError={setError}
                onFix={() => handleFix(true)}
                onGenerateClick={() => setShowGenerateModal(true)}
                autoUpdate={autoUpdate}
                onLayoutChange={handleChangeDirection}
                onAutoLayout={handleAutoFormat}
                onExport={() => handleExport('png')}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;