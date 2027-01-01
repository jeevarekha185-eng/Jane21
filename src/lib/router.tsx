import { createContext, useCallback, useContext, useEffect, useState, type ReactNode, type AnchorHTMLAttributes } from 'react';
import type { AppRoute } from './types';

const VALID_ROUTES = new Set<AppRoute>([
  '/',
  '/modules',
  '/about-safety',
  '/skin-analysis',
  '/medicine-verification',
  '/report-verification',
  '/health-monitoring',
  '/nutrition-advisor',
  '/medical-assistant',
  '/login',
  '/user-details',
]);

function readHashRoute(): { route: AppRoute; hashAnchor: string | null } {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw || raw === '/') return { route: '/', hashAnchor: null };
  // Support "#modules-grid" or "#/skin-analysis"
  if (!raw.startsWith('/')) {
    return { route: '/', hashAnchor: raw };
  }
  const [pathPart] = raw.split('?');
  const normalized = (pathPart.endsWith('/') && pathPart.length > 1
    ? pathPart.slice(0, -1)
    : pathPart) as AppRoute;
  if (VALID_ROUTES.has(normalized)) {
    return { route: normalized, hashAnchor: null };
  }
  return { route: '/', hashAnchor: null };
}

interface RouterContextValue {
  route: AppRoute;
  navigate: (to: AppRoute, sectionId?: string) => void;
}

const RouterContext = createContext<RouterContextValue>({
  route: '/',
  navigate: () => {},
});

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<AppRoute>(() => readHashRoute().route);

  useEffect(() => {
    const onHashChange = () => {
      const { route: nextRoute, hashAnchor } = readHashRoute();
      setRoute(nextRoute);
      if (hashAnchor) {
        requestAnimationFrame(() => {
          document.getElementById(hashAnchor)?.scrollIntoView({ behavior: 'smooth' });
        });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((to: AppRoute, sectionId?: string) => {
    setRoute(to);
    const nextHash = to === '/' ? '#/' : `#${to}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    if (sectionId) {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return <RouterContext.Provider value={{ route, navigate }}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  return useContext(RouterContext);
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: AppRoute;
  sectionId?: string;
}

export function Link({ to, sectionId, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();
  const href = to === '/' ? '#/' : `#${to}`;
  return (
    <a
      href={href}
      onClick={(e) => {
        if (onClick) onClick(e);
        if (!e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
          e.preventDefault();
          navigate(to, sectionId);
        }
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
