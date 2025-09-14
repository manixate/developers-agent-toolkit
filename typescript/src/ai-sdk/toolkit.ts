import { tools } from '@/shared/tools';
import { MastercardDevelopersAgentToolkitConfig } from '@/shared/config';
import { buildContext } from '@/shared/utils';
import { MastercardTool } from './tool';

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

  getTools(): Record<string, any> {
    const toolsMap: Record<string, any> = {};

    this.enabledTools.forEach((tool) => {
      toolsMap[tool.method] = MastercardTool(tool);
    });

    return toolsMap;
  }

  getToolsArray(): any[] {
    return this.enabledTools.map((tool) => MastercardTool(tool));
  }
}
