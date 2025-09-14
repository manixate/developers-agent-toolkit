import { BaseToolkit } from '@langchain/core/tools';
import { tools } from '@/shared/tools';
import { MastercardDevelopersAgentToolkitConfig } from '@/shared/config';
import { buildContext } from '@/shared/utils';
import { MastercardTool } from './tool';

export class MastercardDevelopersAgentToolkit extends BaseToolkit {
  tools: MastercardTool[];

  constructor(private config: MastercardDevelopersAgentToolkitConfig = {}) {
    super();

    const context = buildContext(config);
    const availableTools = tools(context);

    const enabledTools = availableTools.filter((tool) => {
      // If serviceId is provided, disable the services list tool
      if (context.serviceId && tool.method === 'get-services-list') {
        return false;
      }
      return true;
    });

    this.tools = enabledTools.map((tool) => new MastercardTool(tool));
  }

  getTools(): MastercardTool[] {
    return this.tools;
  }
}
