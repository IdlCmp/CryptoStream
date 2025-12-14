import React from 'react';
import { useAppStore } from '../store/appStore';
import { bytesToHex, bytesToText, bytesToB64 } from '../utils/encoding';
import { Download, Copy, RefreshCw, AlertCircle } from 'lucide-react';
import clsx from 'clsx';

export const IOManager: React.FC = () => {
  const { 
    inputText, 
    setInputText, 
    outputBytes, 
    isProcessing, 
    error,
    executionTime
  } = useAppStore();
  
  const [outputFormat, setOutputFormat] = React.useState<'text' | 'hex' | 'base64'>('text');

  const renderOutput = () => {
    if (!outputBytes) return '';
    try {
      if (outputFormat === 'hex') return bytesToHex(outputBytes);
      if (outputFormat === 'base64') return bytesToB64(outputBytes);
      return bytesToText(outputBytes);
    } catch (e) {
      return `[Binary Data - Cannot decode to Text] \nLength: ${outputBytes.length} bytes`;
    }
  };

  const copyToClipboard = () => {
      const text = renderOutput();
      if(text) navigator.clipboard.writeText(text);
  };

  return (
    <div className="flex flex-col h-full flex-1 min-w-[320px] bg-slate-950">
      {/* Input Section */}
      <div className="flex-1 flex flex-col border-b border-slate-800">
        <div className="flex justify-between items-center p-2 px-4 bg-slate-900 border-b border-slate-800">
          <span className="text-sm font-bold text-slate-300">Input</span>
          <span className="text-xs text-slate-500">{inputText.length} chars</span>
        </div>
        <textarea
          className="flex-1 bg-slate-950 p-4 text-slate-300 font-mono text-sm resize-none focus:outline-none focus:bg-slate-900/50 transition-colors"
          placeholder="Type or paste your content here..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          spellCheck={false}
        />
      </div>

      {/* Output Section */}
      <div className="flex-1 flex flex-col bg-slate-950 relative">
        <div className="flex justify-between items-center p-2 px-4 bg-slate-900 border-b border-slate-800 border-t-4 border-t-slate-950">
          <div className="flex items-center gap-4">
             <span className="text-sm font-bold text-slate-300">Output</span>
             <div className="flex bg-slate-800 rounded p-0.5">
                 {(['text', 'hex', 'base64'] as const).map(fmt => (
                     <button
                        key={fmt}
                        onClick={() => setOutputFormat(fmt)}
                        className={clsx(
                            "px-2 py-0.5 text-[10px] uppercase font-bold rounded transition-colors",
                            outputFormat === fmt ? "bg-cyan-600 text-white" : "text-slate-400 hover:text-slate-200"
                        )}
                     >
                         {fmt}
                     </button>
                 ))}
             </div>
          </div>
          
          <div className="flex items-center gap-3">
             {isProcessing && <RefreshCw size={14} className="animate-spin text-cyan-400" />}
             {!isProcessing && executionTime > 0 && (
                 <span className="text-xs text-emerald-400 font-mono">{executionTime.toFixed(1)}ms</span>
             )}
             <button onClick={copyToClipboard} className="text-slate-400 hover:text-white" title="Copy Output">
                 <Copy size={14} />
             </button>
          </div>
        </div>

        <div className="flex-1 relative overflow-hidden">
            {error ? (
                <div className="absolute inset-0 p-4 text-red-400 font-mono text-sm bg-red-950/20 flex flex-col gap-2">
                    <div className="flex items-center gap-2 font-bold">
                        <AlertCircle size={16} /> Pipeline Error
                    </div>
                    <p>{error}</p>
                </div>
            ) : (
                <textarea
                  readOnly
                  className="w-full h-full bg-slate-950 p-4 text-emerald-400 font-mono text-sm resize-none focus:outline-none"
                  value={renderOutput()}
                />
            )}
        </div>
      </div>
    </div>
  );
};
