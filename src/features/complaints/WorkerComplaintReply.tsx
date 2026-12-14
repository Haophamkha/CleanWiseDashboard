"use client";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateComplaintWorkflowMutation } from "@/services/complaintApi";
import { apiError } from "@/lib/api-error";

export function WorkerComplaintReply({ id }: { id: number }) {
  const [send, { isLoading }] = useUpdateComplaintWorkflowMutation();
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const message = String(new FormData(form).get("message") ?? "").trim();
    try {
      await send({ id, action: "ACK", message }).unwrap();
      form.reset(); setError("");
    } catch (err) { setError(apiError(err)); }
  }
  return <form onSubmit={submit} className="space-y-2 rounded-lg border border-slate-200 p-4">
    <label className="block space-y-2 text-sm font-medium">Phản hồi nhân viên<Textarea name="message" required maxLength={2000} rows={3} /></label>
    <Button type="submit" size="sm" disabled={isLoading}>Gửi phản hồi</Button>
    {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
  </form>;
}
