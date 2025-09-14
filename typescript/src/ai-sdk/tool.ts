import { Tool } from '@/shared/types';

// Create a generic tool compatible with AI SDK
export function MastercardTool(mastercardTool: Tool): any {
  return {
    description: mastercardTool.description,
    parameters: mastercardTool.parameters,
    execute: async (args: any) => {
      try {
        return await mastercardTool.execute(args);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw new Error(message);
      }
    },
  };
}
