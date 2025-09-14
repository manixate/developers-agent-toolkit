import { tools } from '@/shared/tools';
import { MastercardDevelopersAgentToolkitConfig } from '@/shared/config';
import { buildContext } from '@/shared/utils';
import { zodToJsonSchema } from 'zod-to-json-schema';
import type { ChatCompletionTool } from 'openai/resources/chat/completions';

export class MastercardDevelopersAgentToolkit {
  private availableTools;
  private enabledTools;

  constructor(private config: MastercardDevelopersAgentToolkitConfig = {}) {
    const context = buildContext(config);
    this.availableTools = tools(context);

    this.enabledTools = this.availableTools.filter((tool) => {
      // If serviceId is provided, disable the services list tool
      if (context.serviceId && tool.method === 'get-services-list') {
        return false;
      }
      return true;
    });
  }

  getTools(): ChatCompletionTool[] {
    return this.enabledTools.map((tool) => ({
      type: 'function' as const,
      function: {
        name: tool.method,
        description: tool.description,
        parameters: zodToJsonSchema(tool.parameters),
      },
    }));
  }

  async handleToolCall(toolName: string, args: any): Promise<string> {
    const tool = this.enabledTools.find((t) => t.method === toolName);
    if (!tool) {
      throw new Error(`Tool ${toolName} not found`);
    }

    try {
      const result = await tool.execute(args);
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(message);
    }
  }

  createToolCallHandler() {
    return async (toolCall: any) => {
      const { name, arguments: args } = toolCall.function;
      const parsedArgs = typeof args === 'string' ? JSON.parse(args) : args;
      return await this.handleToolCall(name, parsedArgs);
    };
  }
}
