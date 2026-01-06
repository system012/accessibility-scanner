export function normalizeUrl(url: string): string {
  return url.trim().toLowerCase();
}

export function hasProtocol(url: string): boolean {
  const trimmed = url.trim();
  return trimmed.startsWith('http://') || trimmed.startsWith('https://');
}

export function isValidUrl(url: string): boolean {
  if (!url || url.trim().length === 0) {
    return false;
  }

  if (!hasProtocol(url)) {
    return false;
  }

  try {
    new URL(url.trim());
    return true;
  } catch {
    return false;
  }
}

export function findDuplicateUrls(urls: string[]): string[] {
  const normalizedUrls = urls.map(normalizeUrl);
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (let i = 0; i < normalizedUrls.length; i++) {
    const normalized = normalizedUrls[i];
    if (seen.has(normalized)) {
      duplicates.add(urls[i]);
    } else {
      seen.add(normalized);
    }
  }

  return Array.from(duplicates);
}
