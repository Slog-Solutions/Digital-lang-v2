import { getRuntimeConfig } from './runtime-config';

const STUDENT_FAVICON_HREF = './brand/favicon-64.png';

const STAFF_FAVICON_SPECS = [
  { key: 'svg', type: 'image/svg+xml', href: './brand/staff-favicon.svg' },
  { key: '32', type: 'image/png', sizes: '32x32', href: './brand/staff-favicon-32.png' },
  { key: '16', type: 'image/png', sizes: '16x16', href: './brand/staff-favicon-16.png' },
] as const;

export function isStudentRoutePath(hash: string, pathname = ''): boolean {
  const hashRoute = hash.startsWith('#') ? hash.slice(1) : hash;
  const routePath = (hashRoute.split('?')[0] || pathname.split('?')[0] || '/').toLowerCase();
  return routePath === '/student' || routePath.startsWith('/student/');
}

export function shouldUseStaffFavicon(platform: string, hash: string, pathname = ''): boolean {
  return platform === 'web' && !isStudentRoutePath(hash, pathname);
}

/**
 * Dynamically swaps the browser tab favicon to the Speaking Book mark on
 * staff web portal routes while preserving legacy Student/Electron icons.
 */
export function syncStaffFavicon(
  doc: Document | undefined = typeof document !== 'undefined' ? document : undefined,
  loc: Pick<Location, 'hash' | 'pathname'> | undefined = typeof window !== 'undefined' ? window.location : undefined,
): void {
  if (!doc?.head || !loc) return;

  const useStaff = shouldUseStaffFavicon(getRuntimeConfig().platform, loc.hash, loc.pathname);
  const existingBase = doc.head.querySelector<HTMLLinkElement>('link[rel="icon"]:not([data-staff-favicon])');

  if (!useStaff) {
    doc.head.querySelectorAll('link[data-staff-favicon]').forEach((el) => el.remove());
    if (existingBase) {
      if (existingBase.getAttribute('href') !== STUDENT_FAVICON_HREF) {
        existingBase.setAttribute('href', STUDENT_FAVICON_HREF);
      }
      existingBase.removeAttribute('sizes');
    }
    return;
  }

  for (const spec of STAFF_FAVICON_SPECS) {
    let link = doc.head.querySelector<HTMLLinkElement>(`link[data-staff-favicon="${spec.key}"]`);
    if (!link) {
      link = doc.createElement('link');
      link.rel = 'icon';
      link.setAttribute('data-staff-favicon', spec.key);
      doc.head.appendChild(link);
    }
    link.type = spec.type;
    if ('sizes' in spec) {
      link.setAttribute('sizes', spec.sizes);
    }
    if (link.getAttribute('href') !== spec.href) {
      link.setAttribute('href', spec.href);
    }
  }

  if (existingBase) {
    if (existingBase.getAttribute('href') !== './brand/staff-favicon-64.png') {
      existingBase.setAttribute('href', './brand/staff-favicon-64.png');
    }
    existingBase.setAttribute('sizes', '64x64');
  }
}
