import { MastercardDevelopersAgentToolkit } from '../';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { tools } from '@/shared/tools';

const mockTool = jest.spyOn(McpServer.prototype, 'tool');

describe('MastercardDevelopersAgentToolkit', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should register all tools with correct method/description when no config', () => {
    new MastercardDevelopersAgentToolkit({});

    const expectedTools = tools({});
    expect(mockTool).toHaveBeenCalledTimes(expectedTools.length);

    expectedTools.forEach((expectedTool, index) => {
      const [method, description] = mockTool.mock.calls[index];
      expect(method).toBe(expectedTool.method);
      expect(description).toBe(expectedTool.description);
    });
  });

  it('should register context-aware tools when apiSpecificationPath configured', () => {
    new MastercardDevelopersAgentToolkit({
      apiSpecification:
        'https://static.developer.mastercard.com/content/service/swagger/path.yaml',
    });

    const expectedTools = tools({
      serviceId: 'service',
      apiSpecificationPath: '/service/swagger/path.yaml',
    }).filter((tool) => tool.method !== 'get-services-list');
    expect(mockTool).toHaveBeenCalledTimes(expectedTools.length);

    expectedTools.forEach((expectedTool, index) => {
      const [method, description] = mockTool.mock.calls[index];
      expect(method).toBe(expectedTool.method);
      expect(description).toBe(expectedTool.description);
    });
  });

  it('should exclude get-services-list when serviceId configured', () => {
    new MastercardDevelopersAgentToolkit({
      service: 'https://developer.mastercard.com/test-service/documentation/',
    });

    const expectedTools = tools({ serviceId: 'test-service' }).filter(
      (tool) => tool.method !== 'get-services-list'
    );
    const registeredMethods = mockTool.mock.calls.map((call) => call[0]);

    expect(registeredMethods).not.toContain('get-services-list');
    expect(mockTool).toHaveBeenCalledTimes(expectedTools.length);

    expectedTools.forEach((expectedTool, index) => {
      const [method, description] = mockTool.mock.calls[index];
      expect(method).toBe(expectedTool.method);
      expect(description).toBe(expectedTool.description);
    });
  });
});
