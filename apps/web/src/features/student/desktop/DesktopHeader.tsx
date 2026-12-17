import {
  ArrowLeft,
  Bell,
  ChevronRight,
  Mic,
  MicOff,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
} from 'lucide-react';
import type { ReactNode } from 'react';

export interface DesktopLessonBreadcrumb {
  language: string;
  flag: ReactNode;
  lessonTitle: string;
  onLanguageClick?: () => void;
}

export interface DesktopLessonChromeProps {
  systemLabel: string;
  connected: boolean;
  onOpenStationDetails: () => void;
  hasLiveClass: boolean;
  onLiveClassAction: () => void;
  micOn: boolean;
  micDisabled?: boolean;
  onToggleMic: () => void;
  unreadCount: number;
  onOpenNotifications: () => void;
}

export function DesktopHeader({
  mode,
  title,
  collapsed,
  onToggleCollapse,
  onBackHome,
  breadcrumb,
  systemLabel,
  connected,
  onOpenStationDetails,
  hasLiveClass,
  onLiveClassAction,
  micOn,
  micBusy,
  micDisabled,
  onToggleMic,
  unreadCount,
  onOpenNotifications,
}: {
  mode: 'shell' | 'lesson';
  title?: string;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onBackHome?: () => void;
  breadcrumb?: DesktopLessonBreadcrumb;
  systemLabel: string;
  connected: boolean;
  onOpenStationDetails: () => void;
  hasLiveClass: boolean;
  onLiveClassAction: () => void;
  micOn: boolean;
  micBusy?: boolean;
  micDisabled?: boolean;
  onToggleMic: () => void;
  unreadCount: number;
  onOpenNotifications: () => void;
}) {
  return (
    <header className="sd-header">
      <div className="sd-heading">
        {mode === 'shell' ? (
          <>
            <button
              type="button"
              className="sd-btn sd-iconbtn"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-pressed={Boolean(collapsed)}
              onClick={onToggleCollapse}
            >
              {collapsed ? <PanelLeftOpen className="sd-icon" /> : <PanelLeftClose className="sd-icon" />}
            </button>
            <span className="sd-divider" aria-hidden="true" />
            <h1>{title}</h1>
          </>
        ) : (
          <>
            <button type="button" className="sd-btn sd-back" onClick={onBackHome}>
              <ArrowLeft className="sd-icon" />
              <span>Home</span>
            </button>
            <span className="sd-divider" aria-hidden="true" />
            <h1>
              {breadcrumb && (
                <span className="sd-crumb">
                  {breadcrumb.onLanguageClick ? (
                    <button
                      type="button"
                      className="sd-btn gap-2 font-medium text-[#182a24] hover:text-[#0b493c]"
                      onClick={breadcrumb.onLanguageClick}
                    >
                      <span className="sd-flag">{breadcrumb.flag}</span>
                      <span>{breadcrumb.language}</span>
                    </button>
                  ) : (
                    <span className="sd-crumb-static">
                      <span className="sd-flag">{breadcrumb.flag}</span>
                      <span>{breadcrumb.language}</span>
                    </span>
                  )}
                  <ChevronRight className="sd-crumb-sep" aria-hidden="true" />
                  <span className="sd-crumb-current">{breadcrumb.lessonTitle}</span>
                </span>
              )}
            </h1>
          </>
        )}
      </div>

      <div className="sd-tools-right">
        <button
          type="button"
          className={`sd-btn sd-station ${connected ? '' : 'down'}`}
          onClick={onOpenStationDetails}
          title={connected ? `System ${systemLabel}` : 'Lab server disconnected'}
        >
          <span className="sd-dot" aria-hidden="true" />
          <span>{connected ? `System ${systemLabel}` : 'Disconnected'}</span>
        </button>

        <button
          type="button"
          className={`sd-btn sd-pill sd-join ${hasLiveClass ? 'on' : ''}`}
          onClick={onLiveClassAction}
        >
          <Radio className="sd-icon" />
          <span>{hasLiveClass ? 'Live class' : 'Join class'}</span>
        </button>

        <button
          type="button"
          className={`sd-btn sd-pill sd-mic ${micOn ? 'on' : ''}`}
          disabled={Boolean(micDisabled || micBusy)}
          aria-pressed={micOn}
          onClick={onToggleMic}
        >
          {micOn ? <Mic className="sd-icon" /> : <MicOff className="sd-icon" />}
          <span>{micOn ? 'Mic on' : 'Mic muted'}</span>
        </button>

        <button
          type="button"
          className={`sd-btn sd-iconbtn sd-bell ${unreadCount > 0 ? 'sd-unread' : ''}`}
          aria-label="Notifications"
          onClick={onOpenNotifications}
        >
          <Bell className="sd-icon" />
        </button>
      </div>
    </header>
  );
}
