import { ToolContext } from '@/shared/types';
import { MastercardDevelopersAgentToolkitConfig } from '@/shared/config';

export function buildContext(
  config: MastercardDevelopersAgentToolkitConfig
): ToolContext {
  const context: ToolContext = {};
  if (config.service != null) {
    const serviceId = parseServiceIdFromUrl(config.service);
    if (serviceId == null) {
      throw new Error(
        'Invalid service URL provided. It should be in the format: https://developer.mastercard.com/<service-id>/documentation/**'
      );
    }

    context.serviceId = serviceId;
  } else if (config.apiSpecification != null) {
    const parsed = parseAPISpecificationPathAndServiceId(
      config.apiSpecification
    );
    if (parsed?.serviceId == null || parsed?.apiSpecificationPath == null) {
      throw new Error(
        'Invalid API specification path provided. It should be in the format: https://static.developer.mastercard.com/content/<service-id>/swagger/<nested-file-path>.yaml'
      );
    }

    context.serviceId = parsed.serviceId;
    context.apiSpecificationPath = parsed.apiSpecificationPath;
  }

  return context;
}

function validateServiceId(serviceId: string): boolean {
  return /^[a-z]+(?:-[a-z0-9]+)*$/i.test(serviceId);
}

function parseServiceIdFromUrl(input: string): string | null {
  try {
    // Extract from https://developer.mastercard.com/<service-id>/documentation/**
    const url = new URL(input);

    if (url.hostname !== 'developer.mastercard.com') {
      return null;
    }

    const pathParts = url.pathname.split('/').filter((part) => part.length > 0);
    // Path should be: /<service-id>/documentation/...
    if (pathParts.length >= 2 && pathParts[1] === 'documentation') {
      const serviceId = pathParts[0];
      if (serviceId && validateServiceId(serviceId)) {
        return serviceId.toLowerCase();
      }
    }

    return null;
  } catch {
    // Not a valid URL, return null
    return null;
  }
}

function parseAPISpecificationPathAndServiceId(
  input: string
): { serviceId: string; apiSpecificationPath: string } | null {
  try {
    // Try to parse as URL first
    const url = new URL(input);

    // Handle full URL: https://static.developer.mastercard.com/content/open-finance-us/swagger/openbanking-us.yaml
    if (url.hostname !== 'static.developer.mastercard.com') {
      return null;
    }
    const pathParts = url.pathname.split('/').filter((part) => part.length > 0);
    // Path should be: content/<service-id>/swagger/<nested-file-path>.yaml
    if (
      pathParts.length >= 4 &&
      pathParts[0] === 'content' &&
      pathParts[2] === 'swagger'
    ) {
      const serviceId = pathParts[1];
      const file = pathParts.slice(3).join('/');

      if (
        serviceId &&
        file &&
        validateServiceId(serviceId) &&
        file.endsWith('.yaml')
      ) {
        return {
          serviceId: serviceId.toLowerCase(),
          apiSpecificationPath: `/${serviceId.toLowerCase()}/swagger/${file}`,
        };
      }
    }

    return null;
  } catch {
    return null;
  }
}
