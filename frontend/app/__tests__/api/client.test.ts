import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ApiError, getBaseUrl, fetcher, get, post, del } from '../../api/client';

const mockFetch = vi.fn();
global.fetch = mockFetch as any;

describe('API Client', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe('getBaseUrl', () => {
    it('returns environment variable when set', () => {
      vi.stubEnv('BACKEND_API_URL', 'http://example.com');
      expect(getBaseUrl()).toBe('http://example.com/api');
    });
  });

  describe('fetcher', () => {
    it('constructs correct URL from base URL and endpoint', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ data: 'test' }),
      });

      await fetcher('/test');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/test'),
        expect.any(Object)
      );
    });

    it('throws ApiError on HTTP error responses', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        json: async () => ({ message: 'Resource not found' }),
      });

      await expect(fetcher('/test')).rejects.toThrow(ApiError);
    });

    it('includes status code in ApiError for bad requests', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        json: async () => ({ message: 'Invalid input' }),
      });

      try {
        await fetcher('/test');
        expect.fail('Expected fetcher to throw');
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError);
        expect((error as ApiError).statusCode).toBe(400);
        expect((error as ApiError).message).toBe('Invalid input');
      }
    });
  });
});
