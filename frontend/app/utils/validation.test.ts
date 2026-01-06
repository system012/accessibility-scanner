import { describe, it, expect } from 'vitest';
import {
  isValidUrl,
  hasProtocol,
  findDuplicateUrls,
  normalizeUrl,
} from './validation';

describe('normalizeUrl', () => {
  it('should trim whitespace', () => {
    expect(normalizeUrl('  https://example.com  ')).toBe('https://example.com');
  });

  it('should convert to lowercase', () => {
    expect(normalizeUrl('HTTPS://EXAMPLE.COM')).toBe('https://example.com');
  });

  it('should trim and convert to lowercase', () => {
    expect(normalizeUrl('  HTTPS://EXAMPLE.COM  ')).toBe('https://example.com');
  });

  it('should handle empty string', () => {
    expect(normalizeUrl('')).toBe('');
  });
});

describe('isValidUrl', () => {
  describe('valid URLs', () => {
    it('should accept valid http URL', () => {
      expect(isValidUrl('http://example.com')).toBe(true);
    });

    it('should accept valid https URL', () => {
      expect(isValidUrl('https://example.com')).toBe(true);
    });

    it('should accept URL with path', () => {
      expect(isValidUrl('https://example.com/path/to/page')).toBe(true);
    });

    it('should accept URL with query parameters', () => {
      expect(isValidUrl('https://example.com?foo=bar&baz=qux')).toBe(true);
    });
  });

  describe('invalid URLs', () => {
    it('should reject URL without protocol', () => {
      expect(isValidUrl('example.com')).toBe(false);
    });

    it('should reject URL with wrong protocol', () => {
      expect(isValidUrl('ftp://example.com')).toBe(false);
    });

    it('should reject empty string', () => {
      expect(isValidUrl('')).toBe(false);
    });

    it('should reject whitespace-only string', () => {
      expect(isValidUrl('   ')).toBe(false);
    });

    it('should reject malformed URL', () => {
      expect(isValidUrl('https://')).toBe(false);
    });

    it('should reject protocol without domain', () => {
      expect(isValidUrl('http://')).toBe(false);
    });

    it('should reject malformed URL with spaces', () => {
      expect(isValidUrl('https://example .com')).toBe(false);
    });
  });

  describe('edge cases', () => {
    it('should handle URL with whitespace around it', () => {
      expect(isValidUrl('  https://example.com  ')).toBe(true);
    });

    it('should handle URL with complex path', () => {
      expect(isValidUrl('https://example.com/path/to/page?query=value#hash')).toBe(true);
    });
  });
});

describe('findDuplicateUrls', () => {
  it('should return empty array when no duplicates', () => {
    const urls = ['https://example.com', 'https://test.com'];
    expect(findDuplicateUrls(urls)).toEqual([]);
  });

  it('should find exact duplicate URLs', () => {
    const urls = ['https://example.com', 'https://test.com', 'https://example.com'];
    const duplicates = findDuplicateUrls(urls);
    expect(duplicates).toContain('https://example.com');
    expect(duplicates).toHaveLength(1);
  });

  it('should find case-insensitive duplicates', () => {
    const urls = ['https://example.com', 'HTTPS://EXAMPLE.COM'];
    const duplicates = findDuplicateUrls(urls);
    expect(duplicates).toHaveLength(1);
  });

  it('should handle empty array', () => {
    expect(findDuplicateUrls([])).toEqual([]);
  });

  it('should handle single-item array', () => {
    expect(findDuplicateUrls(['https://example.com'])).toEqual([]);
  });

  it('should find multiple different duplicates', () => {
    const urls = [
      'https://example.com',
      'https://test.com',
      'https://example.com',
      'https://test.com',
    ];
    const duplicates = findDuplicateUrls(urls);
    expect(duplicates).toHaveLength(2);
    expect(duplicates).toContain('https://example.com');
    expect(duplicates).toContain('https://test.com');
  });

  it('should handle multiple occurrences of same duplicate', () => {
    const urls = [
      'https://example.com',
      'https://example.com',
      'https://example.com',
    ];
    const duplicates = findDuplicateUrls(urls);
    expect(duplicates.length).toBeGreaterThanOrEqual(1);
    expect(duplicates).toContain('https://example.com');
  });
});
