import React, { useState } from 'react';
import { OPERATION_LIST } from '../core/operations';
import { useAppStore } from '../store/appStore';
import { Search, Plus, Zap, Lock, Hash, FileCode } from 'lucide-react';
import { OperationCategory } from '../types';

const CATEGORY_ICONS: Record<OperationCategory, React.ReactNode> = {
  'Encryption': <Lock size={16} className="text-rose-400" />,
  'Encoding': <FileCode size={16} className="text-blue-400" />,
  'Hashing': <Hash size={16} className="text-emerald-400" />,
  'Utility': <Zap size={16} className="text-amber-400" />,
  'National': <Lock size={16} className="text-red-500" />
};

export const OperationLibrary: React.FC = () => {
  const [search, setSearch] = useState('');
  const addStep = useAppStore(state => state.addStep);

  const filteredOps = OPERATION_LIST.filter(op => 
    op.name.toLowerCase().includes(search.toLowerCase()) || 
    op.description.toLowerCase().includes(search.toLowerCase())
  );

  const handleDragStart = (e: React.DragEvent, opId: string) => {
    // Use JSON structure for robust data transfer
    const dragData = JSON.stringify({ type: 'ADD', id: opId });
    e.dataTransfer.setData('text/plain', dragData);
    e.dataTransfer.effectAllowed = 'copyMove';
    
    // Optional: Set a drag image if needed, or leave default
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-r border-slate-800 w-72 flex-shrink-0">
      <div className="p-4 border-b border-slate-800">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2 mb-3">
          <Zap className="text-cyan-400" /> Operations
        </h2>
        <div className="relative">
          <Search className="absolute left-3 top-2.5 text-slate-500" size={16} />
          <input 
            type="text" 
            placeholder="Search..." 
            className="w-full bg-slate-800 text-sm text-slate-200 pl-9 pr-3 py-2 rounded-md border border-slate-700 focus:outline-none focus:border-cyan-500 transition-colors"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-slate-700">
        {filteredOps.map(op => (
          <div 
            key={op.id}
            draggable
            onDragStart={(e) => handleDragStart(e, op.id)}
            onClick={() => addStep(op.id)}
            className="group flex flex-col p-3 mb-2 rounded-lg cursor-grab active:cursor-grabbing hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-all duration-200 select-none"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-200 text-sm">{op.name}</span>
              <Plus size={14} className="opacity-0 group-hover:opacity-100 text-cyan-400 transition-opacity" />
            </div>
            <div className="flex items-center gap-2 mt-1">
               {CATEGORY_ICONS[op.category]}
               <span className="text-xs text-slate-500 uppercase tracking-wider">{op.category}</span>
            </div>
            <p className="text-xs text-slate-400 mt-2 line-clamp-2">{op.description}</p>
          </div>
        ))}
        
        {filteredOps.length === 0 && (
          <div className="text-center text-slate-500 mt-10 text-sm">
            No operations found.
          </div>
        )}
      </div>
    </div>
  );
};