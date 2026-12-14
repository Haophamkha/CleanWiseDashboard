"use client";

import { useState, useSyncExternalStore } from "react";
import { AlertTriangle, Clock3 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { ComplaintSLA } from "@/types/Complaint";

const states = {
  ON_TRACK: { label: "Trong hạn", style: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  DUE_SOON: { label: "Sắp đến hạn", style: "border-amber-200 bg-amber-50 text-amber-800" },
  OVERDUE: { label: "Quá hạn", style: "border-rose-200 bg-rose-50 text-rose-700" },
  WAITING: { label: "Chờ phản hồi", style: "border-blue-200 bg-blue-50 text-blue-700" },
  COMPLETED: { label: "Đã hoàn tất", style: "border-slate-200 bg-slate-50 text-slate-600" },
  COMPLETED_LATE: { label: "Xử lý trễ hạn", style: "border-rose-200 bg-rose-50 text-rose-700" },
};

function subscribeClock(onChange: () => void) {
  const timer = setInterval(onChange, 30000);
  return () => clearInterval(timer);
}

const getMinute = () => Math.floor(Date.now() / 60000);
const getServerMinute = () => null;
const exactDate = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit", month: "2-digit", year: "numeric",
  hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh",
});

function remainingTime(dueAt: string, minute: number, overdue: boolean, hoursOnly = false) {
  const minutes = Math.abs(new Date(dueAt).getTime() / 60000 - minute);
  const duration = hoursOnly ? minutes < 60 ? "dưới 1 giờ" : `${Math.floor(minutes / 60)} giờ`
    : minutes < 1 ? "dưới 1 phút"
    : minutes >= 1440 ? `${Math.floor(minutes / 1440)} ngày`
    : minutes >= 60 ? `${Math.floor(minutes / 60)} giờ`
    : `${Math.ceil(minutes)} phút`;
  return `${overdue ? "Trễ" : "Còn"} ${duration}`;
}

function CompactDeadline({ sla }: { sla?: ComplaintSLA | null }) {
  const minute = useSyncExternalStore(subscribeClock, getMinute, getServerMinute);
  const [open, setOpen] = useState(false);
  if (!sla?.due_at || !["ON_TRACK", "DUE_SOON", "OVERDUE"].includes(sla.status)) {
    return <span className="text-slate-400" title={sla ? states[sla.status].label : "Chưa áp dụng thời hạn"}>—</span>;
  }
  const overdue = sla.status === "OVERDUE";
  const soon = sla.status === "DUE_SOON";
  const text = minute === null ? "—" : remainingTime(sla.due_at, minute, overdue);
  const color = overdue ? "text-rose-700" : soon ? "text-amber-700" : "text-slate-600";
  const Icon = overdue ? AlertTriangle : soon ? Clock3 : null;
  const deadline = exactDate.format(new Date(sla.due_at));
  return <Popover open={open} onOpenChange={setOpen}>
    <PopoverTrigger asChild>
      <button type="button" data-sla-status={sla.status}
        className={`inline-flex cursor-help items-center gap-1.5 whitespace-nowrap rounded text-xs font-medium tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${color}`}
        aria-label={`${text}. ${states[sla.status].label}. Hạn ${deadline}. ${sla.stage_label}`}
        onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
        onClick={(event) => { event.preventDefault(); setOpen(true); }}>
        {Icon && <Icon className="size-3.5 shrink-0" aria-hidden />}
        <time dateTime={sla.due_at}>{text}</time>
      </button>
    </PopoverTrigger>
    <PopoverContent side="top" className="max-w-72 space-y-1 p-3 text-xs"
      onOpenAutoFocus={(event) => event.preventDefault()}
      onCloseAutoFocus={(event) => event.preventDefault()}>
      <p className={`font-semibold ${color}`}>{states[sla.status].label}</p>
      <p className="font-medium text-slate-800">Hạn: {deadline}</p>
      <p className="text-slate-600">{sla.stage_label}</p>
    </PopoverContent>
  </Popover>;
}

export function ComplaintDeadline({ sla, compact = false }: { sla?: ComplaintSLA | null; compact?: boolean }) {
  if (compact) return <CompactDeadline sla={sla} />;
  return <DetailDeadline sla={sla} />;
}

function DetailDeadline({ sla }: { sla?: ComplaintSLA | null }) {
  const minute = useSyncExternalStore(subscribeClock, getMinute, getServerMinute);
  if (!sla) return <span className="text-xs text-slate-400">Chưa áp dụng</span>;
  const state = states[sla.status];
  const Icon = sla.status === "OVERDUE" ? AlertTriangle : Clock3;
  const active = sla.due_at && ["ON_TRACK", "DUE_SOON", "OVERDUE"].includes(sla.status);
  const color = sla.status === "OVERDUE" ? "text-rose-700" : sla.status === "DUE_SOON" ? "text-amber-700" : "text-slate-700";
  return <div className="flex flex-col items-start gap-1 sm:items-end" data-sla-status={sla.status}>
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${state.style}`}>
      <Icon className="size-3 shrink-0" aria-hidden />{sla.status === "OVERDUE" ? "Trễ hạn" : state.label}
    </span>
    {active && minute !== null && <span className={`text-sm font-semibold tabular-nums ${color}`}>{remainingTime(sla.due_at!, minute, sla.status === "OVERDUE", true)}</span>}
  </div>;
}
