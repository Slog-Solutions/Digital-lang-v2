import { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { initSplashSession } from '@/components/splash/splash-session';
import { syncStaffFavicon } from '@/lib/staff-favicon';

initSplashSession();

const queryClient = new QueryClient();

export function App() {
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
    </QueryClientProvider>
  );
}
