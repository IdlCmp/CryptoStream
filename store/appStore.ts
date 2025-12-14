import { create } from 'zustand';
import { RecipeStep, OperationParam } from '../types';
import { v4 as uuidv4 } from 'uuid'; // We need a simple ID generator, see helper below if uuid not avail
// Quick uuid polyfill for this file to avoid deps
const generateId = () => Math.random().toString(36).substring(2, 9);

interface AppState {
  // Input
  inputText: string;
  setInputText: (text: string) => void;
  
  // Recipe
  steps: RecipeStep[];
  addStep: (opId: string, index?: number) => void;
  removeStep: (instanceId: string) => void;
  updateStepParam: (instanceId: string, paramName: string, value: any) => void;
  toggleStep: (instanceId: string) => void;
  moveStep: (instanceId: string, direction: 'up' | 'down') => void;
  reorderStep: (fromIndex: number, toIndex: number) => void;
  clearRecipe: () => void;

  // Output
  outputBytes: Uint8Array | null;
  setOutputBytes: (bytes: Uint8Array | null) => void;
  isProcessing: boolean;
  setIsProcessing: (isProcessing: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;
  executionTime: number;
  setExecutionTime: (time: number) => void;
}

export const useAppStore = create<AppState>((set) => ({
  inputText: 'Hello World',
  setInputText: (text) => set({ inputText: text }),

  steps: [],
  addStep: (opId, index) => set((state) => {
    const newStep = { instanceId: generateId(), opId, params: {}, disabled: false };
    const newSteps = [...state.steps];
    if (index !== undefined && index >= 0 && index <= newSteps.length) {
      newSteps.splice(index, 0, newStep);
    } else {
      newSteps.push(newStep);
    }
    return { steps: newSteps };
  }),
  removeStep: (id) => set((state) => ({
    steps: state.steps.filter((s) => s.instanceId !== id)
  })),
  updateStepParam: (id, key, val) => set((state) => ({
    steps: state.steps.map((s) => s.instanceId === id ? { ...s, params: { ...s.params, [key]: val } } : s)
  })),
  toggleStep: (id) => set((state) => ({
    steps: state.steps.map((s) => s.instanceId === id ? { ...s, disabled: !s.disabled } : s)
  })),
  moveStep: (id, direction) => set((state) => {
    const index = state.steps.findIndex(s => s.instanceId === id);
    if (index === -1) return {};
    const newSteps = [...state.steps];
    if (direction === 'up' && index > 0) {
      [newSteps[index], newSteps[index - 1]] = [newSteps[index - 1], newSteps[index]];
    } else if (direction === 'down' && index < newSteps.length - 1) {
      [newSteps[index], newSteps[index + 1]] = [newSteps[index + 1], newSteps[index]];
    }
    return { steps: newSteps };
  }),
  reorderStep: (fromIndex, toIndex) => set((state) => {
    if (fromIndex === toIndex) return {};
    const newSteps = [...state.steps];
    const [movedStep] = newSteps.splice(fromIndex, 1);
    newSteps.splice(toIndex, 0, movedStep);
    return { steps: newSteps };
  }),
  clearRecipe: () => set({ steps: [] }),

  outputBytes: null,
  setOutputBytes: (bytes) => set({ outputBytes: bytes }),
  isProcessing: false,
  setIsProcessing: (val) => set({ isProcessing: val }),
  error: null,
  setError: (val) => set({ error: val }),
  executionTime: 0,
  setExecutionTime: (val) => set({ executionTime: val }),
}));