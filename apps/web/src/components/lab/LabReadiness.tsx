export interface LabReadinessProps {
  assignedOnlineCount: number;
  connectedUnassignedCount: number;
  totalConnectedDevices: number;
}

export function LabReadiness({
  assignedOnlineCount,
  connectedUnassignedCount,
  totalConnectedDevices,
}: LabReadinessProps) {
  const showDiscreteSegments = totalConnectedDevices > 0 && totalConnectedDevices <= 50;
  const assignedPct = totalConnectedDevices > 0 ? (assignedOnlineCount / totalConnectedDevices) * 100 : 0;

  return (
    <div className="flex flex-1 flex-col justify-center py-[2px]">
      <div className="flex items-center justify-between gap-2 text-[12.5px] min-[1450px]:text-[14px] text-[#5B6964] tabular-nums">
        <b className="font-[555] text-[#182922]">Device assignments</b>
        <span>
          {assignedOnlineCount} of {totalConnectedDevices}
        </span>
      </div>

      {totalConnectedDevices === 0 ? (
        <div className="my-[10px] rounded-[6px] border border-dashed border-[#D5DFD8] px-3 py-3 text-center text-[12px] text-[#5B6964]">
          No connected devices detected yet
        </div>
      ) : showDiscreteSegments ? (
        <div
          className="my-[10px] flex gap-[3px]"
          role="img"
          aria-label={`${assignedOnlineCount} assigned and ${connectedUnassignedCount} unassigned connected devices`}
        >
          {Array.from({ length: totalConnectedDevices }, (_, i) => (
            <i
              key={i}
              className="h-[clamp(14px,2.4vh,26px)] flex-1 rounded-[3px]"
              style={{ backgroundColor: i < assignedOnlineCount ? '#207960' : '#EED5A5' }}
            />
          ))}
        </div>
      ) : (
        <div
          className="my-[10px] flex h-[clamp(14px,2.4vh,26px)] w-full gap-[3px] overflow-hidden rounded-[3px]"
          role="img"
          aria-label={`${assignedOnlineCount} assigned and ${connectedUnassignedCount} unassigned connected devices`}
        >
          {assignedOnlineCount > 0 && (
            <div className="h-full rounded-[3px] bg-[#207960]" style={{ width: `${assignedPct}%` }} />
          )}
          {connectedUnassignedCount > 0 && (
            <div className="h-full flex-1 rounded-[3px] bg-[#EED5A5]" />
          )}
        </div>
      )}

      <div className="flex items-center justify-start gap-[16px] text-[12px] min-[1450px]:text-[13px] text-[#5B6964] tabular-nums">
        <span className="inline-flex items-center gap-[6px]">
          <i className="inline-block h-[8px] w-[8px] rounded-[2px] bg-[#207960]" aria-hidden />
          {assignedOnlineCount} assigned
        </span>
        <span className="inline-flex items-center gap-[6px]">
          <i className="inline-block h-[8px] w-[8px] rounded-[2px] bg-[#E0B978]" aria-hidden />
          {connectedUnassignedCount} unassigned
        </span>
      </div>
    </div>
  );
}
