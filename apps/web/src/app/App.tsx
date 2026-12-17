import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { SplashScreen } from '@/components/splash/SplashScreen';
import { initSplashSession, shouldShowDesktopSplash } from '@/components/splash/splash-session';
import { syncStaffFavicon } from '@/lib/staff-favicon';

initSplashSession();

const queryClient = new QueryClient();

export function App() {
  const [showDesktopSplash, setShowDesktopSplash] = useState(shouldShowDesktopSplash);

  useEffect(() => {
    syncStaffFavicon();
    const unsubscribe = router.subscribe(() => {
      syncStaffFavicon();
    });
    const onHashChange = () => syncStaffFavicon();
    window.addEventListener('hashchange', onHashChange);
    return () => {
      unsubscribe();
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      {/* Keep registration, routing and session restoration running behind the overlay. */}
      {showDesktopSplash && <SplashScreen variant="desktop" onComplete={() => setShowDesktopSplash(false)} />}
    </QueryClientProvider>
  );
}
