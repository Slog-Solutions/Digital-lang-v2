import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MediaAssetScope, ContentPackageFormat } from '@lab/shared';
import { contentPackagesApi } from '../../lib/content-packages-api';
import { queryKeys } from '../../lib/query-keys';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Panel } from '../../components/layout/Panel';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '../lab/class-control/dialogs';

const FORMAT_LABELS: Record<string, string> = {
  SCORM12: 'SCORM 1.2',
  SCORM_12: 'SCORM 1.2',
  SCORM2004: 'SCORM 2004',
  SCORM_2004: 'SCORM 2004',
  XAPI: 'xAPI',
  HTML: 'HTML',
};

const SCOPE_LABELS: Record<string, string> = {
  PRIVATE: 'Private',
  DEPARTMENT: 'Department',
  INSTITUTION: 'Institution',
};

function formatPackageType(value: string): string {
  return FORMAT_LABELS[value] ?? value;
}

/** SCORM / xAPI / HTML content packages — the third tab of the Study Library page. */
export function ContentPackagesTab() {
  const queryClient = useQueryClient();
  const { data: packages, isLoading } = useQuery({ queryKey: queryKeys.contentPackages, queryFn: contentPackagesApi.list });
  const fileRef = useRef<HTMLInputElement>(null);
  const [pkgTitle, setPkgTitle] = useState('');
  const [format, setFormat] = useState<string>(ContentPackageFormat.SCORM12);
  const [scope, setScope] = useState<MediaAssetScope>(MediaAssetScope.INSTITUTION);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeletePkg, setConfirmDeletePkg] = useState<{ id: string; title: string } | null>(null);

  const importMutation = useMutation({
    mutationFn: (file: File) => contentPackagesApi.import(file, { title: pkgTitle, format, scope }),
    onSuccess: () => {
      setPkgTitle('');
      if (fileRef.current) fileRef.current.value = '';
      void queryClient.invalidateQueries({ queryKey: queryKeys.contentPackages });
    },
    onError: (err) => setError(err instanceof Error ? err.message : 'Import failed'),
  });
  const remove = useMutation({
    mutationFn: contentPackagesApi.remove,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.contentPackages }),
  });

  return (
    <div className="space-y-4">
      <Panel title="Import a package" bodyClassName="flex flex-wrap items-end gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="pkg-file-input">File (.zip for SCORM/xAPI, or a single .html)</Label>
            <input id="pkg-file-input" ref={fileRef} type="file" accept=".zip,.html" className="block text-sm text-foreground" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pkg-title-input">Title</Label>
            <Input id="pkg-title-input" value={pkgTitle} onChange={(e) => setPkgTitle(e.target.value)} className="w-56" placeholder="e.g. A1 Grammar Pack" />
          </div>
          <div className="space-y-1.5">
            <Label>Format</Label>
            <Select value={format} onValueChange={setFormat}>
              <SelectTrigger className="w-36" aria-label="Package format">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.values(ContentPackageFormat).map((f) => (
                  <SelectItem key={f} value={f}>
                    {formatPackageType(f)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Scope</Label>
            <Select value={scope} onValueChange={(v) => setScope(v as MediaAssetScope)}>
              <SelectTrigger className="w-40" aria-label="Package scope">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.values(MediaAssetScope).map((s) => (
                  <SelectItem key={s} value={s}>
                    {SCOPE_LABELS[s] ?? s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            onClick={() => fileRef.current?.files?.[0] && pkgTitle && importMutation.mutate(fileRef.current.files[0])}
            disabled={importMutation.isPending || !pkgTitle}
          >
            {importMutation.isPending ? 'Importing…' : 'Import'}
          </Button>
          {error && <p role="alert" className="w-full text-sm text-destructive">{error}</p>}
      </Panel>

      <Panel flush>
        {isLoading ? (
          <p className="p-4 text-sm text-muted-foreground">Loading…</p>
        ) : (
          <div data-flush-table>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Format</TableHead>
                  <TableHead>Entry point</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Imported</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {packages?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">
                      No content packages imported yet.
                    </TableCell>
                  </TableRow>
                )}
                {packages?.map((pkg) => (
                  <TableRow key={pkg.id}>
                    <TableCell className="font-medium text-foreground">{pkg.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{formatPackageType(pkg.format)}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{pkg.entryPoint}</TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums">{(pkg.sizeBytes / 1024).toFixed(1)} KB</TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums">{new Date(pkg.importedAt).toLocaleString()}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => setConfirmDeletePkg({ id: pkg.id, title: pkg.title })}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Panel>

      <ConfirmDialog
        open={confirmDeletePkg !== null}
        onOpenChange={(v) => {
          if (!v) setConfirmDeletePkg(null);
        }}
        title="Delete content package?"
        description={
          confirmDeletePkg
            ? `Remove “${confirmDeletePkg.title}”? Exercises linked to it may no longer launch cleanly.`
            : ''
        }
        confirmLabel="Delete package"
        destructive
        onConfirm={async () => {
          if (confirmDeletePkg) await remove.mutateAsync(confirmDeletePkg.id);
        }}
      />
    </div>
  );
}
