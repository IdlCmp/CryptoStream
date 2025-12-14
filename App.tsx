import React from 'react';
import { OperationLibrary } from './components/OperationLibrary';
import { RecipeBuilder } from './components/RecipeBuilder';
import { IOManager } from './components/IOManager';
import { usePipeline } from './hooks/usePipeline';
import { ShieldCheck } from 'lucide-react';

function App() {
  // Initialize the pipeline hook to listen to store changes
  usePipeline();

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans">
      {/* Header */}
      <header className="h-14 bg-slate-900 border-b border-slate-800 flex items-center px-6 justify-between flex-shrink-0 z-10 shadow-md">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-cyan-500 to-blue-600 p-1.5 rounded-lg shadow-lg shadow-cyan-500/20">
            <ShieldCheck className="text-white" size={20} />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight text-white leading-tight">CryptoStream</h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Client-Side Pipeline</p>
          </div>
        </div>
        <div className="text-xs text-slate-500 flex gap-4">
            <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Worker Ready
            </span>
            <span>v1.0.0</span>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left: Operations */}
        <OperationLibrary />
        
        {/* Center: Recipe */}
        <RecipeBuilder />
        
        {/* Right: Input/Output */}
        <IOManager />
      </main>
    </div>
  );
}

export default App;
