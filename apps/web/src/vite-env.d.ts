/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Set to 'false' to build without live class translation (see src/lib/features.ts). */
  readonly VITE_FEATURE_TRANSLATION?: string;
}
