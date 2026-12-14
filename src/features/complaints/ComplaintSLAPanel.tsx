import { Clock3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ComplaintDetail } from "@/types/Complaint";
import { ComplaintDeadline } from "./ComplaintDeadline";
import { formatComplaintDate } from "./complaint-format";

export function ComplaintSLAPanel({ detail }: { detail: ComplaintDetail }) {
  const sla = detail.sla;
  if (!sla) return null;
  const dueAt = sla.due_at ?? sla.completion_due_at ?? sla.decision_due_at;
  return <Card className="border-blue-100 shadow-none">
    <CardHeader className="flex-wrap items-start justify-between gap-2 p-4 pb-2 sm:flex-row sm:items-center">
      <CardTitle className="flex items-center gap-2 text-base"><Clock3 className="size-4 text-blue-600" />Thời hạn xử lý</CardTitle>
      <ComplaintDeadline sla={sla} />
    </CardHeader>
    <CardContent className="p-4 pt-1">
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-500">
        <p>Tiếp nhận: <time dateTime={detail.created_at} className="text-slate-600">{formatComplaintDate(detail.created_at)}</time></p>
        {sla.status !== "WAITING" && <p>Hết hạn xử lý: <time dateTime={dueAt} className="text-slate-600">{formatComplaintDate(dueAt)}</time></p>}
      </div>
    </CardContent>
  </Card>;
}
