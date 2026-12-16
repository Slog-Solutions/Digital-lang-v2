import * as React from 'react';
import { cn } from '@/lib/utils';

export interface AvatarProps extends React.ComponentProps<'div'> {}

export function Avatar({ className, ...props }: AvatarProps) {
  return (
    <div
      data-slot="avatar"
      className={cn(
        'relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full select-none',
        className
      )}
      {...props}
    />
  );
}

export interface AvatarImageProps extends React.ComponentProps<'img'> {}

export function AvatarImage({ className, src, alt, ...props }: AvatarImageProps) {
  const [hasError, setHasError] = React.useState(false);

  if (!src || hasError) return null;

  return (
    <img
      data-slot="avatar-image"
      src={src}
      alt={alt}
      onError={() => setHasError(true)}
      className={cn('aspect-square h-full w-full object-cover', className)}
      {...props}
    />
  );
}

export interface AvatarFallbackProps extends React.ComponentProps<'div'> {}

export function AvatarFallback({ className, ...props }: AvatarFallbackProps) {
  return (
    <div
      data-slot="avatar-fallback"
      className={cn(
        'flex h-full w-full items-center justify-center rounded-full bg-slate-100 font-semibold text-slate-700',
        className
      )}
      {...props}
    />
  );
}
