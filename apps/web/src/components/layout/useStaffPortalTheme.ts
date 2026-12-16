import { useEffect } from 'react';

/**
 * Applies the `staff-shell-active` class on `<html>` while a staff route or
 * login view is mounted so Radix UI portals (dialogs, selects, dropdowns) on
 * `document.body` inherit staff design tokens without affecting Student pages.
 */
export function useStaffPortalTheme(): void {
  useEffect(() => {
    document.documentElement.classList.add('staff-shell-active');
    return () => {
      document.documentElement.classList.remove('staff-shell-active');
    };
  }, []);
}
