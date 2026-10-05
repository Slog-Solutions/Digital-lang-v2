/**
 * Build-time feature flags. Vite inlines `import.meta.env.VITE_*` at build,
 * so a flag turned off here removes the UI from the bundle's behaviour
 * entirely — there is no runtime request to a server that cannot answer.
 *
 * VITE_FEATURE_TRANSLATION — live class translation (nav entry, the
 * Speech Translation page, the teacher's per-class control). On unless the
 * value is exactly 'false'; the offline lab build sets it to 'false'
 * (apps/web/Dockerfile and deploy/Build-Installer.ps1), since translation
 * needs a cloud or GPU service that an offline lab does not have. The
 * student-side selector is hidden separately, by the server omitting the
 * `translation` block from station snapshots when no translator is set.
 */
export const TRANSLATION_ENABLED = import.meta.env.VITE_FEATURE_TRANSLATION !== 'false';
