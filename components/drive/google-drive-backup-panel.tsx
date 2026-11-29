'use client';

import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  CloudUpload,
  ExternalLink,
  HardDrive,
  LogOut,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  getDriveAccessToken,
  initDriveAuth,
  signInWithGoogleDrive,
  signOutGoogleDrive,
} from '@/lib/google/drive-auth';
import { useAuth } from '@/components/providers/auth-provider';

interface DriveBackupFile {
  id: string;
  name: string;
  createdTime?: string;
  modifiedTime?: string;
  size?: string;
  webViewLink?: string;
}

type PendingConfirmAction =
  | { kind: 'overwrite'; file: DriveBackupFile }
  | { kind: 'restore'; file: DriveBackupFile }
  | { kind: 'delete'; file: DriveBackupFile };

interface GoogleDriveBackupPanelProps {
  scope: 'user' | 'admin';
  variant?: 'glass' | 'admin';
  onRestored?: () => void;
}

function formatBytes(raw?: string): string {
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return '—';
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Calm, trustworthy Google Drive Backup panel.
 * - Uses Firebase Auth GoogleAuthProvider with strict in-memory OAuth access token caching.
 * - Always requires an explicit custom confirmation dialog before overwriting, restoring,
 *   or deleting user-owned Google Drive backup files.
 */
export function GoogleDriveBackupPanel({
  scope,
  variant = 'glass',
  onRestored,
}: GoogleDriveBackupPanelProps) {
  const { token: sykoToken } = useAuth();

  const [needsAuth, setNeedsAuth] = useState(true);
  const [driveUser, setDriveUser] = useState<User | null>(null);
  const [files, setFiles] = useState<DriveBackupFile[]>([]);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [backupLabel, setBackupLabel] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] =
    useState<PendingConfirmAction | null>(null);

  const loadBackups = useCallback(async (explicitToken?: string) => {
    const accessToken = explicitToken ?? getDriveAccessToken();
    if (!accessToken) {
      setNeedsAuth(true);
      return;
    }

    setIsLoadingFiles(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/drive/backups', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: 'no-store',
      });
      const data = (await res.json()) as {
        files?: DriveBackupFile[];
        error?: string;
      };
      if (res.status === 401) {
        setNeedsAuth(true);
        setErrorMessage('Google Drive session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        setErrorMessage(data.error || 'Could not load Google Drive backups.');
        return;
      }
      setFiles(data.files ?? []);
    } catch {
      setErrorMessage('Unable to reach Google Drive backup service.');
    } finally {
      setIsLoadingFiles(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = initDriveAuth(
      (user, accessToken) => {
        setDriveUser(user);
        setNeedsAuth(false);
        loadBackups(accessToken);
      },
      () => {
        setDriveUser(null);
        setNeedsAuth(true);
      }
    );
    return unsubscribe;
  }, [loadBackups]);

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setIsSigningIn(true);
    try {
      const { user, accessToken } = await signInWithGoogleDrive();
      setDriveUser(user);
      setNeedsAuth(false);
      await loadBackups(accessToken);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Google Drive sign-in failed.';
      setErrorMessage(msg);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleGoogleSignOut = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    await signOutGoogleDrive();
    setDriveUser(null);
    setFiles([]);
    setNeedsAuth(true);
  };

  const handleCreateBackup = async () => {
    const accessToken = getDriveAccessToken();
    if (!accessToken) {
      setNeedsAuth(true);
      return;
    }
    if (!sykoToken) {
      setErrorMessage('Please sign in to Sykodoc before backing up data.');
      return;
    }

    setIsMutating(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/drive/backups', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'X-Sykodoc-Auth': `Bearer ${sykoToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          scope,
          label: backupLabel.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        file?: DriveBackupFile;
        sessionCount?: number;
        error?: string;
      };
      if (res.status === 401) {
        setNeedsAuth(true);
        setErrorMessage('Google Drive session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        setErrorMessage(data.error || 'Could not create backup.');
        return;
      }
      setBackupLabel('');
      setStatusMessage(
        `Backup "${data.file?.name ?? 'sykodoc-backup.json'}" saved to Google Drive (${data.sessionCount ?? 0} session(s)).`
      );
      await loadBackups(accessToken);
    } catch {
      setErrorMessage('Could not create backup in Google Drive.');
    } finally {
      setIsMutating(false);
    }
  };

  const executeConfirmedAction = async () => {
    if (!pendingConfirm) return;
    const action = pendingConfirm;
    setPendingConfirm(null);

    const accessToken = getDriveAccessToken();
    if (!accessToken) {
      setNeedsAuth(true);
      return;
    }

    setIsMutating(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      if (action.kind === 'overwrite') {
        if (!sykoToken) {
          setErrorMessage('Sykodoc session missing.');
          return;
        }
        const res = await fetch('/api/drive/backups', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'X-Sykodoc-Auth': `Bearer ${sykoToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            scope,
            overwriteFileId: action.file.id,
          }),
        });
        const data = (await res.json()) as {
          file?: DriveBackupFile;
          sessionCount?: number;
          error?: string;
        };
        if (!res.ok) {
          setErrorMessage(data.error || 'Failed to overwrite backup.');
          return;
        }
        setStatusMessage(
          `Updated "${action.file.name}" in Google Drive (${data.sessionCount ?? 0} session(s)).`
        );
        await loadBackups(accessToken);
      } else if (action.kind === 'restore') {
        if (!sykoToken) {
          setErrorMessage('Sykodoc session missing.');
          return;
        }
        const res = await fetch(
          `/api/drive/backups/${encodeURIComponent(action.file.id)}`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'X-Sykodoc-Auth': `Bearer ${sykoToken}`,
            },
          }
        );
        const data = (await res.json()) as {
          restoredSessions?: number;
          restoredCategories?: number;
          error?: string;
        };
        if (!res.ok) {
          setErrorMessage(data.error || 'Failed to restore backup.');
          return;
        }
        setStatusMessage(
          `Restored ${data.restoredSessions ?? 0} session(s) and ${data.restoredCategories ?? 0} progress segment(s) from "${action.file.name}".`
        );
        onRestored?.();
      } else if (action.kind === 'delete') {
        const res = await fetch(
          `/api/drive/backups/${encodeURIComponent(action.file.id)}`,
          {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          setErrorMessage(data.error || 'Failed to delete backup.');
          return;
        }
        setStatusMessage(`Deleted "${action.file.name}" from Google Drive.`);
        await loadBackups(accessToken);
      }
    } catch {
      setErrorMessage('Google Drive operation failed.');
    } finally {
      setIsMutating(false);
    }
  };

  const isAdminTheme = variant === 'admin';
  const cardClass = isAdminTheme
    ? 'rounded-[14px] border border-[#E4DACB] bg-white p-5 shadow-[0_1px_2px_rgba(46,42,38,0.05),0_6px_20px_rgba(46,42,38,0.06)] space-y-5'
    : 'glass-panel rounded-3xl p-6 sm:p-8 space-y-5';

  const headingClass = isAdminTheme
    ? 'text-base font-semibold text-[#2E2A26]'
    : 'font-display text-2xl sm:text-3xl font-medium text-[#1c2422]';

  const mutedTextClass = isAdminTheme ? 'text-[#6B635A]' : 'text-[#54625e]';

  const primaryBtnClass = isAdminTheme
    ? 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] bg-[#C76B5A] px-4 py-2 text-sm font-semibold text-white hover:brightness-105 transition cursor-pointer disabled:opacity-50'
    : 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2c4a43] px-4 py-2 text-sm font-medium text-[#f8faf9] hover:bg-[#213833] transition-colors cursor-pointer disabled:opacity-50';

  const secondaryBtnClass = isAdminTheme
    ? 'inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[10px] border border-[#E4DACB] bg-white px-3 text-xs font-semibold text-[#2E2A26] hover:bg-[#F3ECE0] transition-colors cursor-pointer disabled:opacity-50'
    : 'inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#1c2422]/15 bg-white/80 px-3 text-xs font-medium text-[#1c2422] hover:bg-white transition-colors cursor-pointer disabled:opacity-50';

  return (
    <section className={cardClass} aria-label="Google Drive Backup">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <HardDrive
              className={`h-5 w-5 shrink-0 ${
                isAdminTheme ? 'text-[#C76B5A]' : 'text-[#2c4a43]'
              }`}
              aria-hidden="true"
            />
            <h2 className={headingClass}>Google Drive Backup</h2>
          </div>
          <p className={`text-sm leading-relaxed max-w-2xl ${mutedTextClass}`}>
            {scope === 'admin'
              ? 'Save and restore full backend snapshots (all sessions, reports, and custom progress-bar settings) directly in your Google Drive.'
              : 'Keep a personal JSON backup of your conversations, reports, and progress configuration in your own Google Drive.'}
          </p>
        </div>

        {!needsAuth && driveUser && (
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                isAdminTheme
                  ? 'border border-[#CADDCF] bg-[#EAF1EB] text-[#4A7256]'
                  : 'border border-[#2c4a43]/20 bg-[#e6ece9] text-[#2c4a43]'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="max-w-[200px] truncate">
                {driveUser.email || driveUser.displayName || 'Google Drive connected'}
              </span>
            </span>
            <button
              type="button"
              onClick={handleGoogleSignOut}
              className={secondaryBtnClass}
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Disconnect</span>
            </button>
          </div>
        )}
      </div>

      {/* Sign-in Prompt with Official Google Material Button Styling */}
      {needsAuth ? (
        <div
          className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${
            isAdminTheme
              ? 'border-[#E4DACB] bg-[#FBF7F0]'
              : 'border-[#1c2422]/10 bg-white/60'
          }`}
        >
          <p className={`text-sm leading-relaxed ${mutedTextClass}`}>
            Connect your Google account to create, browse, restore, or manage your
            Sykodoc backup files in Google Drive. Access tokens remain strictly in
            memory for this session and are never stored in browser storage.
          </p>

          <button
            type="button"
            disabled={isSigningIn}
            onClick={handleGoogleSignIn}
            className="inline-flex min-h-[44px] items-center justify-center gap-3 rounded-full border border-[#747775] bg-white px-5 py-2.5 text-sm font-medium text-[#1f1f1f] shadow-xs hover:bg-[#f8f9fa] hover:shadow-sm transition cursor-pointer disabled:opacity-55"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#4285F4]/10 text-xs font-bold text-[#4285F4]"
            >
              G
            </span>
            <span>
              {isSigningIn ? 'Connecting Google Drive…' : 'Sign in with Google'}
            </span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Create New Backup Toolbar */}
          <div
            className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${
              isAdminTheme
                ? 'border-[#E4DACB] bg-[#FBF7F0]'
                : 'border-[#1c2422]/10 bg-white/60'
            }`}
          >
            <input
              type="text"
              maxLength={24}
              value={backupLabel}
              onChange={(e) => setBackupLabel(e.target.value)}
              placeholder="Optional backup label (e.g. weekly)"
              aria-label="Optional backup label"
              className={`min-h-[44px] flex-1 rounded-xl border px-3.5 text-sm ${
                isAdminTheme
                  ? 'border-[#E4DACB] bg-white text-[#2E2A26]'
                  : 'border-[#1c2422]/15 bg-white/90 text-[#1c2422]'
              }`}
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isMutating}
                onClick={handleCreateBackup}
                className={primaryBtnClass}
              >
                <CloudUpload className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {isMutating ? 'Saving backup…' : 'Back up to Google Drive'}
                </span>
              </button>

              <button
                type="button"
                disabled={isLoadingFiles || isMutating}
                onClick={() => loadBackups()}
                aria-label="Refresh Google Drive backups"
                className={secondaryBtnClass}
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isLoadingFiles ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {statusMessage && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-[#7FA188]/40 bg-[#EAF1EB] px-4 py-3 text-sm text-[#30543B]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#8c3d32]/30 bg-[#8c3d32]/10 px-4 py-3 text-sm text-[#7a3127]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Existing Backup Files List */}
          <div className="space-y-2.5">
            <h3
              className={`text-xs font-semibold uppercase tracking-wider ${mutedTextClass}`}
            >
              Saved Backups in Google Drive ({files.length})
            </h3>

            {isLoadingFiles ? (
              <p className={`text-sm ${mutedTextClass}`}>
                Loading backup files from Google Drive…
              </p>
            ) : files.length === 0 ? (
              <div
                className={`rounded-xl border border-dashed px-4 py-6 text-center text-sm ${
                  isAdminTheme
                    ? 'border-[#E4DACB] bg-[#FBF7F0] text-[#6B635A]'
                    : 'border-[#1c2422]/15 bg-white/50 text-[#54625e]'
                }`}
              >
                No Sykodoc backups found in your Google Drive yet. Create your first
                backup above.
              </div>
            ) : (
              <ul className="divide-y divide-[#1c2422]/10 rounded-2xl border border-[#1c2422]/10 bg-white/75 overflow-hidden">
                {files.map((file) => (
                  <li
                    key={file.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate font-mono text-xs sm:text-sm font-medium text-[#1c2422]">
                        {file.name}
                      </p>
                      <p className={`text-xs ${mutedTextClass}`}>
                        Modified {formatDate(file.modifiedTime || file.createdTime)} ·{' '}
                        {formatBytes(file.size)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {file.webViewLink && (
                        <a
                          href={file.webViewLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={secondaryBtnClass}
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Drive</span>
                        </a>
                      )}

                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() =>
                          setPendingConfirm({ kind: 'overwrite', file })
                        }
                        className={secondaryBtnClass}
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Overwrite</span>
                      </button>

                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() =>
                          setPendingConfirm({ kind: 'restore', file })
                        }
                        className={secondaryBtnClass}
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Restore</span>
                      </button>

                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() =>
                          setPendingConfirm({ kind: 'delete', file })
                        }
                        aria-label={`Delete ${file.name} from Google Drive`}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#8c3d32]/25 bg-white px-3 text-xs font-medium text-[#8c3d32] hover:bg-[#8c3d32]/8 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Mandatory Explicit Confirmation Modal for Destructive / Mutating Operations */}
      {pendingConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="drive-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#1c2422]/12 bg-white p-6 shadow-xl space-y-4">
            <h3
              id="drive-confirm-title"
              className="text-base font-semibold text-[#1c2422]"
            >
              {pendingConfirm.kind === 'delete'
                ? 'Delete backup from Google Drive?'
                : pendingConfirm.kind === 'overwrite'
                ? 'Overwrite existing Google Drive backup?'
                : 'Restore backup into Sykodoc?'}
            </h3>

            <p className="text-sm leading-relaxed text-[#54625e]">
              {pendingConfirm.kind === 'delete' ? (
                <>
                  This will permanently remove{' '}
                  <strong className="font-mono text-[#1c2422]">
                    {pendingConfirm.file.name}
                  </strong>{' '}
                  from your Google Drive. This action cannot be undone.
                </>
              ) : pendingConfirm.kind === 'overwrite' ? (
                <>
                  This will replace the contents of{' '}
                  <strong className="font-mono text-[#1c2422]">
                    {pendingConfirm.file.name}
                  </strong>{' '}
                  in your Google Drive with the current Sykodoc data snapshot.
                </>
              ) : (
                <>
                  This will load sessions and progress-bar settings from{' '}
                  <strong className="font-mono text-[#1c2422]">
                    {pendingConfirm.file.name}
                  </strong>{' '}
                  into the active Sykodoc backend.
                </>
              )}
            </p>

            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingConfirm(null)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#1c2422]/15 bg-white px-4 text-sm font-medium text-[#1c2422] hover:bg-[#f4f6f4] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeConfirmedAction}
                className={`inline-flex min-h-[44px] items-center justify-center rounded-xl px-4 text-sm font-medium text-white cursor-pointer ${
                  pendingConfirm.kind === 'delete'
                    ? 'bg-[#8c3d32] hover:bg-[#732f25]'
                    : isAdminTheme
                    ? 'bg-[#C76B5A] hover:brightness-105'
                    : 'bg-[#2c4a43] hover:bg-[#213833]'
                }`}
              >
                {pendingConfirm.kind === 'delete'
                  ? 'Delete permanently'
                  : pendingConfirm.kind === 'overwrite'
                  ? 'Confirm overwrite'
                  : 'Confirm restore'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
