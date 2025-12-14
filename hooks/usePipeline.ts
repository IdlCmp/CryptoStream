import { useEffect, useRef, useCallback } from 'react';
import { useAppStore } from '../store/appStore';
import { createWorker } from '../worker/workerFactory';
import { textToBytes } from '../utils/encoding';

export const usePipeline = () => {
  const workerRef = useRef<Worker | null>(null);
  const { 
    inputText, 
    steps, 
    setOutputBytes, 
    setIsProcessing, 
    setError, 
    setExecutionTime 
  } = useAppStore();

  // Initialize worker
  useEffect(() => {
    // We use { type: 'module' } to allow imports inside the worker blob
    try {
        workerRef.current = createWorker();
        
        workerRef.current.onmessage = (e) => {
          const { type, output, duration, error } = e.data;
          setIsProcessing(false);
          
          if (type === 'SUCCESS') {
            setOutputBytes(output);
            setExecutionTime(duration);
            setError(null);
          } else {
            setError(error);
            setOutputBytes(null);
          }
        };

        workerRef.current.onerror = (e) => {
            setIsProcessing(false);
            // Better error extraction for module loading failures
            const msg = e instanceof ErrorEvent ? e.message : 'Script loading failed (Network or CORS issue)';
            setError("Worker System Error: " + msg);
            console.error("Worker Error Detail:", e);
        }
    } catch (e) {
        setError("Failed to create worker: " + (e as Error).message);
    }

    return () => {
      workerRef.current?.terminate();
    };
  }, []); // Run once on mount

  // Debounced execution
  useEffect(() => {
    if (!workerRef.current) return;

    setIsProcessing(true);
    const timeoutId = setTimeout(() => {
      try {
        const inputBytes = textToBytes(inputText);
        
        // Pass plain objects to worker
        const serializableRecipe = steps.map(s => ({
            opId: s.opId,
            params: s.params,
            disabled: s.disabled
        }));

        workerRef.current?.postMessage({
          input: inputBytes,
          recipe: serializableRecipe
        });
      } catch (err) {
        setError("Input encoding error: " + (err as Error).message);
        setIsProcessing(false);
      }
    }, 400); // Slightly increased debounce for heavier ops

    return () => clearTimeout(timeoutId);
  }, [inputText, steps]); 
};