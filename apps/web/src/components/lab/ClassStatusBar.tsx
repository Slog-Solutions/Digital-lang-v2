import { useEffect, useRef, useState } from 'react';
import { AudioLines, Check, Clock3, Copy, Monitor, RefreshCw, UsersRound } from 'lucide-react';
import { resolveClassStartedAtMs, type ClassView } from '@/lib/classroom-api';

export interface ClassStatusBarProps {
  currentClass: ClassView | null | undefined;
  connectionLost: boolean;
  totalConnectedDevices: number;
  onReconnect: () => void;
  reconnecting?: boolean;
}

async function copyJoinCode(text: string): Promise<boolean> {
  try {
    if (window.isSecureContext && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to textarea + execCommand for plain-HTTP LAN hosts.
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

function formatElapsed(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export function ClassStatusBar({
  currentClass,
  connectionLost,
  totalConnectedDevices,
  onReconnect,
  reconnecting = false,
}: ClassStatusBarProps) {
  const isLive = !connectionLost && currentClass?.state === 'ACTIVE';
  const startedAtMs = isLive ? resolveClassStartedAtMs(currentClass) : null;

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  useEffect(() => {
    if (!isLive || startedAtMs === null) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [isLive, startedAtMs]);

  async function handleCopy(): Promise<void> {
    if (!currentClass?.code) return;
    if (!(await copyJoinCode(currentClass.code))) return;
    setCopied(true);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1500);
  }

  if (connectionLost) {
    return (
      <div className="lab-class-row flex flex-wrap items-center justify-between gap-[10px] max-[650px]:py-[14px]">
        <div className="flex min-w-0 items-center gap-[15px] max-[650px]:gap-[9px]">
          <span className="inline-flex shrink-0 items-center gap-[6px] rounded-[6px] bg-[#FFEFDA] px-[10px] py-[6px] text-[12px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] font-[610] text-[#8C4C03] max-[650px]:px-[8px] max-[650px]:py-[6px]">
            <span className="inline-block h-[7px] w-[7px] shrink-0 rounded-full bg-[#BD7621]" aria-hidden />
            Offline
          </span>
          <strong className="truncate text-[clamp(15px,1.22vw,19px)] font-[620] tracking-[-0.027em] text-[#182922] max-[650px]:text-[14px]">
            Lab connection lost
          </strong>
        </div>

        <button
          type="button"
          onClick={onReconnect}
          disabled={reconnecting}
          className="inline-flex items-center gap-[6px] rounded-[5px] px-1.5 py-[7px] text-[12.5px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] font-[560] text-[#0A604B] transition-colors duration-150 hover:bg-[#E7EEEA] disabled:opacity-60"
        >
          <RefreshCw className="h-[15px] w-[15px] stroke-[1.75]" aria-hidden />
          <span>{reconnecting ? 'Reconnecting…' : 'Reconnect'}</span>
        </button>
      </div>
    );
  }

  if (isLive && currentClass) {
    const elapsedText = startedAtMs !== null ? formatElapsed(nowMs - startedAtMs) : null;
    return (
      <div className="lab-class-row flex flex-wrap items-center justify-between gap-[10px] max-[650px]:py-[14px]">
        <div className="flex min-w-0 flex-wrap items-center gap-[15px] max-[650px]:gap-[9px] max-[575px]:flex-1">
          <span className="inline-flex shrink-0 items-center gap-[6px] rounded-[6px] bg-[#E5F5EA] px-[10px] py-[6px] text-[12px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] font-[610] text-[#09624A] max-[650px]:px-[8px]">
            <AudioLines className="h-4 w-4 shrink-0 stroke-[2.2] max-[650px]:hidden" aria-hidden />
            Live
          </span>

          <strong className="truncate text-[clamp(15px,1.22vw,19px)] font-[620] tracking-[-0.027em] text-[#182922] max-[650px]:text-[14px]">
            {currentClass.title}
          </strong>

          {elapsedText ? (
            <span className="inline-flex items-center gap-[7px] border-l border-[#E3E8E4] pl-[15px] text-[13px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] text-[#5B6964] tabular-nums max-[650px]:gap-[4px] max-[650px]:pl-[7px] max-[650px]:text-[12px] max-[575px]:ml-auto max-[379px]:hidden">
              <Clock3 className="h-[15px] w-[15px] shrink-0 stroke-[1.75]" aria-hidden />
              <span>{elapsedText}</span>
            </span>
          ) : (
            <span
              className="inline-flex items-center gap-[7px] border-l border-[#E3E8E4] pl-[15px] text-[13px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] text-[#5B6964] tabular-nums max-[650px]:gap-[4px] max-[650px]:pl-[7px] max-[650px]:text-[12px] max-[575px]:ml-auto max-[379px]:hidden"
              title="Class session is active"
            >
              <UsersRound className="h-[15px] w-[15px] shrink-0 stroke-[1.75]" aria-hidden />
              <span>{currentClass.memberCount} joined</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-[15px] text-[13px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] text-[#5B6964] max-[650px]:text-[12px] max-[575px]:basis-full max-[575px]:justify-between max-[575px]:pt-[3px]">
          <span>Join code</span>
          <button
            type="button"
            onClick={() => void handleCopy()}
            title={copied ? 'Join code copied' : `Copy join code ${currentClass.code}`}
            aria-label={copied ? `Join code ${currentClass.code} copied` : `Copy join code ${currentClass.code}`}
            className="ml-1 inline-flex items-center gap-[10px] rounded-[6px] border border-[#E3E8E4] bg-[#F8FAF8] px-[9px] py-[6px] text-[14px] font-[650] tracking-[0.09em] text-[#17382E] transition-colors duration-150 hover:bg-[#EEF4F0] max-[650px]:px-[7px] max-[650px]:py-[5px] max-[650px]:text-[12px]"
          >
            <span>{copied ? 'Copied' : currentClass.code}</span>
            {copied ? (
              <Check className="h-[15px] w-[15px] shrink-0 stroke-[2] text-[#0B473B]" aria-hidden />
            ) : (
              <Copy className="h-[15px] w-[15px] shrink-0 stroke-[1.75] text-[#0B473B]" aria-hidden />
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="lab-class-row flex flex-wrap items-center justify-between gap-[10px] max-[650px]:py-[14px]">
      <div className="flex min-w-0 items-center gap-[15px] max-[650px]:gap-[9px]">
        <span className="inline-flex shrink-0 items-center gap-[6px] rounded-[6px] bg-[#EEF1EF] px-[10px] py-[6px] text-[12px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] font-[610] text-[#4B5955] max-[650px]:px-[8px]">
          <span className="inline-block h-[7px] w-[7px] shrink-0 rounded-full bg-[#82918A]" aria-hidden />
          Standby
        </span>
        <strong className="truncate text-[clamp(15px,1.22vw,19px)] font-[620] tracking-[-0.027em] text-[#182922] max-[650px]:text-[14px]">
          No class in session
        </strong>
      </div>

      <div className="flex items-center gap-[7px] text-[13px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] text-[#5B6964] tabular-nums max-[650px]:hidden">
        <Monitor className="h-4 w-4 shrink-0 stroke-[1.75]" aria-hidden />
        <span>
          {totalConnectedDevices} {totalConnectedDevices === 1 ? 'device' : 'devices'} connected
        </span>
      </div>
    </div>
  );
}
