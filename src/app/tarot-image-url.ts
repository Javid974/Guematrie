import { environment } from 'src/environments/environment';

export function buildTarotImageUrl(path?: string | null): string {
  if (!path) {
    return '';
  }

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${environment.imageBaseUrl}${normalizedPath}`;
}
