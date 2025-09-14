import { StructuredTool } from '@langchain/core/tools';
import { z } from 'zod';
import { Tool } from '@/shared/types';

export class MastercardTool extends StructuredTool {
  name: string;
  description: string;
  schema: z.ZodObject<any>;

  constructor(private tool: Tool) {
    super();
    this.name = tool.method;
    this.description = tool.description;
    this.schema = tool.parameters;
  }

  protected async _call(args: any): Promise<string> {
    try {
      return await this.tool.execute(args);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(message);
    }
  }
}
