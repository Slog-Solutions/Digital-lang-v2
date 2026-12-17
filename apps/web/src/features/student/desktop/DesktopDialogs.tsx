import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  LogOut,
  MonitorCheck,
  Radio,
  Settings,
  WifiOff,
  X,
} from 'lucide-react';
import { ApiError } from '../../../lib/api-client';
import { stationApi } from '../../../lib/station-api';
import { getInitials } from '../useStudentDesktopTheme';
import type { StudentSection } from '../StudentDrawer';

interface DesktopModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  variant?: 'default' | 'wide' | 'announcement';
  children: ReactNode;
}

export function DesktopModal({ open, title, onClose, variant = 'default', children }: DesktopModalProps) {
  const titleRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const frame = requestAnimationFrame(() => {
      titleRef.current?.focus({ preventScroll: true });
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const modalClass = ['sd-modal', variant === 'wide' ? 'wide' : '', variant === 'announcement' ? 'announcement' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className="sd-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={modalClass} role="dialog" aria-modal="true" aria-label={title}>
        <div className="sd-modal-head">
          <h2 ref={titleRef} tabIndex={-1}>
            {title}
          </h2>
          <button type="button" className="sd-btn sd-iconbtn" onClick={onClose} aria-label="Close">
            <X className="sd-icon" />
          </button>
        </div>
        <div className="sd-modal-body">{children}</div>
      </div>
    </div>
  );
}

export function StationDetailsDialog({
  open,
  onClose,
  systemLabel,
  connected,
  signedIn,
  onReconnect,
}: {
  open: boolean;
  onClose: () => void;
  systemLabel: string;
  connected: boolean;
  signedIn: boolean;
  onReconnect: () => void;
}) {
  return (
    <DesktopModal open={open} title={`System ${systemLabel}`} onClose={onClose}>
      <div className="sd-info">
        {connected ? <MonitorCheck className="sd-icon" /> : <WifiOff className="sd-icon" />}
        <div>
          <strong>{connected ? 'Connected to the lab' : 'Connection lost'}</strong>
          <p>
            {connected
              ? `This workstation is assigned to student seat ${systemLabel}.`
              : signedIn
                ? 'Live class and submissions are unavailable. You can continue reading on this computer.'
                : 'Live class and sign-in are unavailable until this station reconnects.'}
          </p>
        </div>
      </div>
      <div className="sd-modal-actions">
        {connected ? (
          <button type="button" className="sd-btn sd-primary" onClick={onClose}>
            Done
          </button>
        ) : (
          <button
            type="button"
            className="sd-btn sd-primary"
            onClick={() => {
              onReconnect();
              onClose();
            }}
          >
            Reconnect
          </button>
        )}
      </div>
    </DesktopModal>
  );
}

export function JoinClassDialog({
  open,
  onClose,
  stationToken,
  connected,
  onOpenLiveClass,
}: {
  open: boolean;
  onClose: () => void;
  stationToken: string | null;
  connected: boolean;
  onOpenLiveClass?: () => void;
}) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  async function submit(): Promise<void> {
    const clean = code.trim().toUpperCase();
    if (!clean) {
      setError('Enter the class code shared by your teacher.');
      inputRef.current?.focus();
      return;
    }
    if (!stationToken || !connected) {
      setError('Reconnect to the lab before joining a live class.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await stationApi.joinLiveClass(stationToken, clean);
      setCode('');
      onClose();
      onOpenLiveClass?.();
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        setError('Too many tries. Wait a minute and try again.');
      } else {
        setError(err instanceof Error ? err.message : 'Check your class code and try again.');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <DesktopModal open={open} title="Join live class" onClose={onClose}>
      <p>Enter the short code your teacher shares when starting the class.</p>
      <label className="sd-field-label" htmlFor="sd-join-code">
        Class code
        <input
          ref={inputRef}
          id="sd-join-code"
          className="sd-input uppercase tracking-widest"
          maxLength={12}
          autoComplete="off"
          placeholder="Enter class code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              void submit();
            }
          }}
        />
      </label>
      {error && (
        <p className="sd-error" role="alert">
          {error}
        </p>
      )}
      <div className="sd-modal-actions">
        <button type="button" className="sd-btn sd-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="sd-btn sd-primary" disabled={busy || !stationToken} onClick={() => void submit()}>
          {busy ? 'Joining…' : 'Join class'}
          {!busy && <ArrowRight className="sd-icon" />}
        </button>
      </div>
    </DesktopModal>
  );
}

export interface TeacherBroadcastMessage {
  id: string;
  text: string;
  severity: 'info' | 'warning';
  receivedAt: string;
}

export function TeacherMessageModal({
  message,
  liveClassTitle,
  hasSavedLesson,
  onClose,
  onViewLiveClass,
}: {
  message: TeacherBroadcastMessage | null;
  liveClassTitle: string | null;
  hasSavedLesson: boolean;
  onClose: () => void;
  onViewLiveClass: () => void;
}) {
  return (
    <DesktopModal open={Boolean(message)} title="Message from your teacher" variant="announcement" onClose={onClose}>
      {message && (
        <>
          <div className="sd-teacher-note">
            <Radio className="sd-icon" />
            <span>{liveClassTitle ? `${liveClassTitle} · Live` : 'Classroom announcement'}</span>
          </div>
          <blockquote className="sd-blockquote">“{message.text}”</blockquote>
          <p>{hasSavedLesson ? 'Your place in the lesson is saved.' : 'You can return to your work when you are ready.'}</p>
          <div className="sd-modal-actions">
            <button type="button" className="sd-btn sd-secondary" onClick={onClose}>
              {hasSavedLesson ? 'Return to lesson' : 'Dismiss'}
            </button>
            {liveClassTitle && (
              <button
                type="button"
                className="sd-btn sd-primary"
                onClick={() => {
                  onClose();
                  onViewLiveClass();
                }}
              >
                View live class
              </button>
            )}
          </div>
        </>
      )}
    </DesktopModal>
  );
}

export interface DesktopNotificationItem {
  id: string;
  title: string;
  detail: string;
  actionSection?: StudentSection;
}

export function NotificationsDialog({
  open,
  onClose,
  items,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  items: DesktopNotificationItem[];
  onNavigate: (section: StudentSection) => void;
}) {
  return (
    <DesktopModal open={open} title="Notifications" onClose={onClose}>
      {items.length === 0 ? (
        <div className="sd-info">
          <CheckCircle2 className="sd-icon" />
          <div>
            <strong>You’re all caught up</strong>
            <p>Live class alerts and newly assigned work will appear here.</p>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-[#e9eee9]">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              className="sd-btn w-full justify-between py-3 px-1 hover:bg-[#f8faf8] rounded-md"
              onClick={() => {
                if (item.actionSection) onNavigate(item.actionSection);
                onClose();
              }}
            >
              <span className="flex items-start gap-3 min-w-0">
                <span className="sd-tile !w-9 !h-9">
                  <ClipboardList className="sd-icon" />
                </span>
                <span className="sd-row-desc">
                  <strong>{item.title}</strong>
                  <small>{item.detail}</small>
                </span>
              </span>
              <ChevronRight className="sd-icon text-[#74857d]" />
            </button>
          ))}
        </div>
      )}
      <div className="sd-modal-actions">
        <button type="button" className="sd-btn sd-primary" onClick={onClose}>
          Done
        </button>
      </div>
    </DesktopModal>
  );
}

export function AccountModal({
  open,
  onClose,
  studentName,
  serviceNumber,
  systemLabel,
  onNavigate,
  onSignOut,
}: {
  open: boolean;
  onClose: () => void;
  studentName: string;
  serviceNumber: string;
  systemLabel: string;
  onNavigate: (section: StudentSection) => void;
  onSignOut: () => void;
}) {
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  useEffect(() => {
    if (!open) setConfirmSignOut(false);
  }, [open]);

  if (confirmSignOut) {
    return (
      <DesktopModal open={open} title="Sign out?" onClose={onClose}>
        <p>This signs {studentName} out of System {systemLabel} and returns to station sign-in.</p>
        <div className="sd-modal-actions">
          <button type="button" className="sd-btn sd-secondary" onClick={() => setConfirmSignOut(false)}>
            Cancel
          </button>
          <button
            type="button"
            className="sd-btn sd-primary"
            onClick={() => {
              setConfirmSignOut(false);
              onClose();
              onSignOut();
            }}
          >
            Sign out
          </button>
        </div>
      </DesktopModal>
    );
  }

  return (
    <DesktopModal open={open} title={studentName} onClose={onClose}>
      <div className="flex items-center gap-3 pb-3 mb-2 border-b border-[#e9eee9]">
        <span className="sd-avatar">{getInitials(studentName)}</span>
        <div className="sd-row-desc">
          <strong>{studentName}</strong>
          <small>{serviceNumber} · System {systemLabel}</small>
        </div>
      </div>

      <button
        type="button"
        className="sd-btn w-full justify-between py-3 px-1 hover:bg-[#f8faf8] rounded-md"
        onClick={() => {
          onNavigate('progress');
          onClose();
        }}
      >
        <span className="flex items-center gap-3">
          <span className="sd-tile !w-9 !h-9">
            <BarChart3 className="sd-icon" />
          </span>
          <span className="sd-row-desc">
            <strong>My progress</strong>
            <small>Study time and lesson progress</small>
          </span>
        </span>
        <ChevronRight className="sd-icon text-[#74857d]" />
      </button>

      <button
        type="button"
        className="sd-btn w-full justify-between py-3 px-1 hover:bg-[#f8faf8] rounded-md border-t border-[#e9eee9]"
        onClick={() => {
          onNavigate('achievements');
          onClose();
        }}
      >
        <span className="flex items-center gap-3">
          <span className="sd-tile t1 !w-9 !h-9">
            <Award className="sd-icon" />
          </span>
          <span className="sd-row-desc">
            <strong>Achievements</strong>
            <small>Completed milestones and badges</small>
          </span>
        </span>
        <ChevronRight className="sd-icon text-[#74857d]" />
      </button>

      <button
        type="button"
        className="sd-btn w-full justify-between py-3 px-1 hover:bg-[#f8faf8] rounded-md border-t border-[#e9eee9]"
        onClick={() => {
          onNavigate('settings');
          onClose();
        }}
      >
        <span className="flex items-center gap-3">
          <span className="sd-tile t2 !w-9 !h-9">
            <Settings className="sd-icon" />
          </span>
          <span className="sd-row-desc">
            <strong>Settings</strong>
            <small>Display and reading preferences</small>
          </span>
        </span>
        <ChevronRight className="sd-icon text-[#74857d]" />
      </button>

      <button
        type="button"
        className="sd-btn w-full justify-between py-3 px-1 hover:bg-[#f8faf8] rounded-md border-t border-[#e9eee9]"
        onClick={() => setConfirmSignOut(true)}
      >
        <span className="flex items-center gap-3">
          <span className="sd-tile !w-9 !h-9 !bg-[#fff2eb] !text-[#983e28]">
            <LogOut className="sd-icon" />
          </span>
          <span className="sd-row-desc">
            <strong>Sign out</strong>
            <small>Return to station sign-in</small>
          </span>
        </span>
        <ChevronRight className="sd-icon text-[#74857d]" />
      </button>
    </DesktopModal>
  );
}
