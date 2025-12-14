export type DataType = 'text' | 'hex' | 'base64' | 'bytes';

export interface OperationParam {
  name: string;
  label: string;
  type: 'string' | 'number' | 'boolean' | 'select';
  options?: string[] | readonly string[]; // For select type
  defaultValue?: any;
}

export interface Operation {
  id: string;
  name: string;
  description: string;
  category: 'Encryption' | 'Encoding' | 'Hashing' | 'Utility' | 'National';
  params?: OperationParam[];
  // Executor runs in the worker context
  run: (input: Uint8Array, params: Record<string, any>) => Promise<Uint8Array>;
}

export interface RecipeStep {
  instanceId: string;
  opId: string;
  params: Record<string, any>;
  disabled: boolean;
}

export interface PipelineResult {
  output: Uint8Array;
  duration: number; // ms
  error?: string;
}

export type OperationCategory = Operation['category'];