import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { tools } from '@/shared/tools';
import { MastercardDevelopersAgentToolkitConfig } from '@/shared/config';
import { buildContext } from '@/shared/utils';
import { version } from '../../package.json';

export class MastercardDevelopersAgentToolkit extends McpServer {
  constructor(config: MastercardDevelopersAgentToolkitConfig = {}) {
    super({
      name: 'mastercard-developers-mcp',
      version: version,
      capabilities: {
        tools: {},
      },
    });

    this.registerAllTools(config);
  }

  private registerAllTools(config: MastercardDevelopersAgentToolkitConfig) {
    const context = buildContext(config);

    const availableTools = tools(context);
    const enabledTools = availableTools.filter((tool) => {
      // If serviceId is provided, disable the services list tool
      if (context.serviceId && tool.method === 'get-services-list') {
        return false;
      }

      return true;
    });

    enabledTools.forEach((tool) => {
      this.tool(
        tool.method,
        tool.description,
        tool.parameters.shape,
        async (params: any) => {
          try {
            const result = await tool.execute(params);
            return { content: [{ type: 'text' as const, text: result }] };
          } catch (error) {
            const message =
              error instanceof Error ? error.message : String(error);
            return {
              content: [
                { type: 'text' as const, text: message, isError: true },
              ],
            };
          }
        }
      );
    });
  }
}
