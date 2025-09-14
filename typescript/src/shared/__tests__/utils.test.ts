import { buildContext } from '../utils';

describe('buildContext function', () => {
  describe('success cases', () => {
    it('should return empty context when no config provided', () => {
      const result = buildContext({});
      expect(result).toEqual({});
    });

    it('should parse service URL and extract serviceId', () => {
      const result = buildContext({
        service:
          'https://developer.mastercard.com/open-finance-us/documentation/',
      });
      expect(result).toEqual({
        serviceId: 'open-finance-us',
      });
    });

    it('should parse API specification URL and extract serviceId and apiSpecificationPath', () => {
      const result = buildContext({
        apiSpecification:
          'https://static.developer.mastercard.com/content/test-service/swagger/api.yaml',
      });
      expect(result).toEqual({
        serviceId: 'test-service',
        apiSpecificationPath: '/test-service/swagger/api.yaml',
      });
    });

    it('should handle nested API specification paths', () => {
      const result = buildContext({
        apiSpecification:
          'https://static.developer.mastercard.com/content/payment-gateway/swagger/nested/spec.yaml',
      });
      expect(result).toEqual({
        serviceId: 'payment-gateway',
        apiSpecificationPath: '/payment-gateway/swagger/nested/spec.yaml',
      });
    });

    it('should handle service IDs with hyphens and numbers', () => {
      const result = buildContext({
        service:
          'https://developer.mastercard.com/open-finance-us-v2/documentation/',
      });
      expect(result).toEqual({
        serviceId: 'open-finance-us-v2',
      });
    });
  });

  describe('error cases', () => {
    it('should throw error for invalid service URL format', () => {
      expect(() => {
        buildContext({
          service: 'https://invalid-domain.com/service/documentation/',
        });
      }).toThrow('Invalid service URL provided');
    });

    it('should throw error for service URL without documentation path', () => {
      expect(() => {
        buildContext({ service: 'https://developer.mastercard.com/service/' });
      }).toThrow('Invalid service URL provided');
    });

    it('should throw error for invalid API specification URL format', () => {
      expect(() => {
        buildContext({
          apiSpecification:
            'https://invalid-domain.com/content/service/swagger/api.yaml',
        });
      }).toThrow('Invalid API specification path provided');
    });

    it('should throw error for API specification without proper path structure', () => {
      expect(() => {
        buildContext({
          apiSpecification:
            'https://static.developer.mastercard.com/invalid/path.yaml',
        });
      }).toThrow('Invalid API specification path provided');
    });

    it('should throw error for API specification without .yaml extension', () => {
      expect(() => {
        buildContext({
          apiSpecification:
            'https://static.developer.mastercard.com/content/service/swagger/api.json',
        });
      }).toThrow('Invalid API specification path provided');
    });

    it('should throw error for invalid service ID format (contains invalid characters)', () => {
      expect(() => {
        buildContext({
          service:
            'https://developer.mastercard.com/service_with_underscore/documentation/',
        });
      }).toThrow('Invalid service URL provided');
    });
  });
});
