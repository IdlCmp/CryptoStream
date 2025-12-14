import React, { useState } from 'react';
import { useAppStore } from '../store/appStore';
import { OPERATIONS } from '../core/operations';
import { GripVertical, X, Eye, EyeOff, ChevronUp, ChevronDown, Settings } from 'lucide-react';
import { OperationParam } from '../types';
import clsx from 'clsx';

const ParamInput: React.FC<{ 
  param: OperationParam, 
  value: any, 
  onChange: (val: any) => void 
}> = ({ param, value, onChange }) => {
  if (param.type === 'select') {
    return (
      <select 
        value={value || param.defaultValue}
        onChange={(e) => onChange(e.target.value)}
        className="bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded p-1 w-full focus:outline-none focus:border-cyan-500"
      >
        {param.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    );
  }
  return (
    <input 
      type="text" 
      value={value === undefined ? param.defaultValue : value}
      onChange={(e) => onChange(e.target.value)}
      className="bg-slate-900 border border-slate-700 text-slate-300 text-xs rounded p-1 w-full focus:outline-none focus:border-cyan-500"
    />
  );
};

export const RecipeBuilder: React.FC = () => {
  const { steps, addStep, removeStep, updateStepParam, toggleStep, moveStep, reorderStep, clearRecipe } = useAppStore();
  
  // Drag State
  const [isDraggingOverContainer, setIsDraggingOverContainer] = useState(false);
  const [dragInsertIndex, setDragInsertIndex] = useState<number | null>(null);
  
  // Helper to process drop data
  const processDrop = (e: React.DragEvent, targetIndex: number) => {
    try {
        const rawData = e.dataTransfer.getData('text/plain');
        if (!rawData) return;
        
        const data = JSON.parse(rawData);
        
        if (data.type === 'ADD' && data.id) {
            if (OPERATIONS[data.id]) {
                addStep(data.id, targetIndex);
            }
        } else if (data.type === 'MOVE' && typeof data.index === 'number') {
             const fromIndex = data.index;
             // Adjust index if we are moving down, because removing the item shifts indices
             let finalDropIndex = targetIndex;
             if (fromIndex < targetIndex) {
                 finalDropIndex -= 1;
             }
             reorderStep(fromIndex, finalDropIndex);
        }
    } catch (err) {
        console.error("Failed to process drop", err);
    }
  };

  // --- Container Handlers ---

  const handleContainerDragOver = (e: React.DragEvent) => {
    e.preventDefault(); 
    e.dataTransfer.dropEffect = 'copy'; 
    
    // Logic: If we are over the container (gaps), calculate closest index geometrically
    if (e.currentTarget === e.target || (e.target as HTMLElement).classList.contains('step-container')) {
       setIsDraggingOverContainer(true);
       
       const container = e.currentTarget as HTMLElement;
       const stepElements = Array.from(container.querySelectorAll('[data-step-index]'));
       
       if (stepElements.length === 0) {
           setDragInsertIndex(0);
           return;
       }

       const mouseY = e.clientY;
       let foundIndex = -1;

       // Find the first item whose center is below the mouse cursor
       // This implies we want to insert BEFORE that item
       for (let i = 0; i < stepElements.length; i++) {
           const rect = stepElements[i].getBoundingClientRect();
           const centerY = rect.top + rect.height / 2;
           if (mouseY < centerY) {
               foundIndex = i;
               break;
           }
       }

       // If mouse is below all items, append
       if (foundIndex === -1) {
           setDragInsertIndex(stepElements.length);
       } else {
           setDragInsertIndex(foundIndex);
       }
    }
  };

  const handleContainerDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.currentTarget === e.target) {
        setIsDraggingOverContainer(false);
        setDragInsertIndex(null);
    }
  };

  const handleContainerDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOverContainer(false);
    
    // Use the geometrically calculated index
    const finalIndex = dragInsertIndex !== null ? dragInsertIndex : steps.length;
    setDragInsertIndex(null);
    
    processDrop(e, finalIndex);
  };

  // --- Item Handlers ---

  const handleItemDragStart = (e: React.DragEvent, index: number) => {
    const dragData = JSON.stringify({ type: 'MOVE', index });
    e.dataTransfer.setData('text/plain', dragData);
    e.dataTransfer.effectAllowed = 'copyMove';
    // Small timeout to allow the ghost to be created before we might hide original (optional)
  };

  const handleItemDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.stopPropagation(); // Handle it here
    e.dataTransfer.dropEffect = 'copy';

    // Calculate insertion point (Top vs Bottom half)
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const midY = rect.top + rect.height / 2;
    const isTopHalf = e.clientY < midY;
    
    const targetIndex = isTopHalf ? index : index + 1;
    setDragInsertIndex(targetIndex);
    setIsDraggingOverContainer(true); 
  };

  const handleItemDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOverContainer(false);
    
    // Prioritize the calculated insert index if available
    const finalIndex = dragInsertIndex !== null ? dragInsertIndex : dropIndex;
    setDragInsertIndex(null);
    
    processDrop(e, finalIndex);
  };

  return (
    <div 
      className="flex flex-col h-full bg-slate-900/50 flex-1 border-r border-slate-800 min-w-[320px]"
      onDragOver={handleContainerDragOver}
      onDragLeave={handleContainerDragLeave}
      onDrop={handleContainerDrop}
    >
      <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <Settings className="text-cyan-400" /> Recipe
        </h2>
        {steps.length > 0 && (
            <button 
                onClick={clearRecipe}
                className="text-xs text-red-400 hover:text-red-300 px-2 py-1 rounded hover:bg-slate-800 transition"
            >
                Clear All
            </button>
        )}
      </div>

      <div className={clsx(
        "flex-1 overflow-y-auto p-4 transition-colors duration-200 relative step-container min-h-0", 
        isDraggingOverContainer ? "bg-slate-800/30" : "bg-slate-950/50"
      )}>
        {steps.length === 0 && (
          <div className={clsx(
            "h-full flex flex-col items-center justify-center border-2 border-dashed rounded-xl transition-all pointer-events-none",
            isDraggingOverContainer ? "border-cyan-500 text-cyan-400 bg-cyan-950/20" : "border-slate-800 text-slate-500"
          )}>
            <Settings size={48} className={clsx("mb-4", isDraggingOverContainer ? "opacity-100 animate-bounce" : "opacity-20")} />
            <p className="font-semibold">{isDraggingOverContainer ? "Drop Operation Here" : "Drag operations here"}</p>
            {!isDraggingOverContainer && <p className="text-sm opacity-50">(or click from library)</p>}
          </div>
        )}

        {/* List Steps */}
        <div className="flex flex-col gap-3 pb-8 pointer-events-none"> 
            {steps.map((step, index) => {
            const op = OPERATIONS[step.opId];
            if (!op) return null;

            // Insertion Lines (Absolute positioned to prevent layout shift)
            const showTopLine = dragInsertIndex === index;
            const showBottomLine = dragInsertIndex === index + 1 && index === steps.length - 1;

            return (
                <div key={step.instanceId} className="relative group">
                    {/* Visual Insertion Indicator (Top) - Absolute overlay */}
                    {showTopLine && (
                        <div className="absolute -top-1.5 left-0 right-0 h-1 rounded-full bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.8)] z-10 pointer-events-none" />
                    )}

                    <div 
                        data-step-index={index}
                        draggable
                        onDragStart={(e) => handleItemDragStart(e, index)}
                        onDragOver={(e) => handleItemDragOver(e, index)}
                        onDrop={(e) => handleItemDrop(e, dragInsertIndex !== null ? dragInsertIndex : index)}
                        className={`bg-slate-800 rounded-md border shadow-lg transition-all duration-200 pointer-events-auto relative z-0 ${step.disabled ? 'border-slate-800 opacity-60' : 'border-slate-700 hover:border-cyan-500/50'}`}
                    >
                        {/* Header */}
                        <div className="flex items-center gap-2 p-2 border-b border-slate-700/50 bg-slate-800/50 rounded-t-md cursor-grab active:cursor-grabbing">
                            <GripVertical size={16} className="text-slate-600" />
                            <span className={`font-semibold text-sm flex-1 ${step.disabled ? 'text-slate-500' : 'text-slate-200'}`}>
                            {op.name}
                            </span>
                            
                            <div className="flex items-center gap-1">
                                <button onClick={() => moveStep(step.instanceId, 'up')} disabled={index === 0} className="p-1 text-slate-500 hover:text-cyan-400 disabled:opacity-20"><ChevronUp size={14}/></button>
                                <button onClick={() => moveStep(step.instanceId, 'down')} disabled={index === steps.length -1} className="p-1 text-slate-500 hover:text-cyan-400 disabled:opacity-20"><ChevronDown size={14}/></button>
                                <div className="w-px h-4 bg-slate-700 mx-1"></div>
                                <button onClick={() => toggleStep(step.instanceId)} className="p-1 text-slate-500 hover:text-amber-400">
                                    {step.disabled ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                                <button onClick={() => removeStep(step.instanceId)} className="p-1 text-slate-500 hover:text-red-400">
                                    <X size={14} />
                                </button>
                            </div>
                        </div>

                        {/* Params */}
                        {op.params && op.params.length > 0 && !step.disabled && (
                            <div className="p-3 bg-slate-900/30 space-y-2">
                            {op.params.map(param => (
                                <div key={param.name} className="flex flex-col gap-1">
                                <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                                    {param.label}
                                </label>
                                <ParamInput 
                                    param={param} 
                                    value={step.params[param.name]} 
                                    onChange={(val) => updateStepParam(step.instanceId, param.name, val)}
                                />
                                </div>
                            ))}
                            </div>
                        )}
                    </div>

                    {/* Visual Insertion Indicator (Bottom - only for last item) */}
                    {showBottomLine && (
                        <div className="absolute -bottom-1.5 left-0 right-0 h-1 rounded-full bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.8)] z-10 pointer-events-none" />
                    )}
                </div>
            );
            })}
        </div>
      </div>
    </div>
  );
};