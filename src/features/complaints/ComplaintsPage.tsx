"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetComplaintsQuery, useGetComplaintSlaSummaryQuery } from "@/services/complaintApi";
import { Card, CardContent } from "@/components/ui/card";
import { useDebounced } from "@/features/refunds/refund-utils";
import { ComplaintsFilter, type ComplaintStatusFilter } from "./ComplaintsFilter";
import { ComplaintsTable } from "./ComplaintsTable";
import { DisciplineInbox } from "./DisciplineInbox";
import type { ComplaintReporterRole } from "@/types/Complaint";

export function ComplaintsPage({ initialTab }: { initialTab: "complaints" | "discipline" }) {
  const searchParams = useSearchParams();
  const tab = searchParams ? (searchParams.get("tab") === "discipline" ? "discipline" : "complaints") : initialTab;

  function selectTab(value: string) {
    const url = new URL(window.location.href);
    if (value === "discipline") url.searchParams.set("tab", value);
    else url.searchParams.delete("tab");
    window.history.replaceState(null, "", url);
  }

  return (
    <Tabs value={tab} onValueChange={selectTab} className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-slate-950">Khiếu nại</h1>
        <p className="mt-1 text-sm text-slate-500">Tiếp nhận phản ánh, theo dõi phương án và kết quả xử lý.</p>
      </header>
      <TabsList aria-label="Mục quản lý khiếu nại" className="h-auto flex-wrap">
        <TabsTrigger value="complaints">Khiếu nại</TabsTrigger>
        <TabsTrigger value="discipline">Điểm tín nhiệm nhân viên</TabsTrigger>
      </TabsList>
      <TabsContent value="complaints"><ComplaintInbox /></TabsContent>
      <TabsContent value="discipline"><DisciplineInbox /></TabsContent>
    </Tabs>
  );
}

function ComplaintInbox() {
  const { data: slaSummary } = useGetComplaintSlaSummaryQuery(undefined, { pollingInterval: 30000 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ComplaintStatusFilter>("PENDING");
  const [reporterFilter, setReporterFilter] = useState<
    ComplaintReporterRole | ""
  >("");
  const debouncedSearch = useDebounced(search).trim();

  const {
    currentData: complaints,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetComplaintsQuery({
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(statusFilter === "SENT" || statusFilter === "ACCEPTED"
      ? { workflow_status: statusFilter }
      : statusFilter ? { status: statusFilter } : {}),
    ...(reporterFilter ? { reporter_role: reporterFilter } : {}),
  }, { pollingInterval: 30000, refetchOnFocus: true });

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3" aria-label="Thống kê thời hạn khiếu nại">
        {[
          { label: "Sắp đến hạn", value: slaSummary?.due_soon, color: "text-amber-700", note: "Cần admin xử lý sớm" },
          { label: "Quá hạn", value: slaSummary?.overdue, color: "text-rose-700", note: "Cần ưu tiên xử lý" },
          { label: "Khiếu nại hôm nay", value: slaSummary?.today_total, color: "text-blue-700", note: `Ngày ${slaSummary?.today_date ? slaSummary.today_date.split("-").reverse().join("/") : "—"}` },
        ].map(item => <Card key={item.label} className="shadow-none"><CardContent className="space-y-1 p-4">
          <p className="text-sm text-slate-500">{item.label}</p>
          <p className={`text-2xl font-semibold tabular-nums ${item.color}`}>{item.value ?? "—"}</p>
          <p className={`text-xs ${item.label === "Khiếu nại hôm nay" ? "font-medium text-blue-600" : "text-slate-500"}`}>{item.note}</p>
        </CardContent></Card>)}
      </div>
      <ComplaintsFilter
        search={search}
        status={statusFilter}
        reporterRole={reporterFilter}
        onSearchChange={setSearch}
        onStatusChange={setStatusFilter}
        onReporterRoleChange={setReporterFilter}
        refreshing={isFetching}
        onRefresh={() => void refetch()}
      />
      <ComplaintsTable complaints={complaints ?? []} loading={isLoading || (isFetching && !complaints)}
        failed={isError} onRetry={() => void refetch()} />
    </div>
  );
}
