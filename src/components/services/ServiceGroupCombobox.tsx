"use client";

import { useId, useState } from "react";
import { Check, ChevronsUpDown, Loader2, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useCreateServiceGroupMutation, type ServiceGroup } from "@/services/servicesApi";
import { apiError } from "@/features/bookings/booking-ui";
import { serviceCodeError, suggestGroupCode } from "./serviceCodes";

type Props = {
  value: string;
  onChange: (code: string) => void;
  groups: ServiceGroup[];
  disabled?: boolean;
  loading?: boolean;
  loadError?: boolean;
  onRetry?: () => void;
  onBusyChange: (busy: boolean) => void;
  onDraftChange: (creating: boolean) => void;
};

export default function ServiceGroupCombobox({ value, onChange, groups, disabled, loading, loadError, onRetry, onBusyChange, onDraftChange }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [newCode, setNewCode] = useState("");
  const [manualCode, setManualCode] = useState(false);
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdGroup, setCreatedGroup] = useState<ServiceGroup | null>(null);
  const [createGroup, { isLoading: saving }] = useCreateServiceGroupMutation();
  const labelId = useId();
  const nameId = useId();
  const codeId = useId();
  const candidate = newCode.trim().toUpperCase();
  const allGroups = createdGroup && !groups.some(g => g.id === createdGroup.id) ? [...groups, createdGroup] : groups;
  const selected = allGroups.find(g => g.code.toUpperCase() === value.trim().toUpperCase());
  const existing = allGroups.find(g => g.code.toUpperCase() === candidate);
  const formatError = serviceCodeError(candidate);
  const matches = allGroups.filter(g => (g.is_active || g.code === value) && `${g.name} ${g.code}`.toLocaleLowerCase("vi").includes(search.trim().toLocaleLowerCase("vi")));
  const select = (code: string) => { onChange(code); setOpen(false); setCreating(false); onDraftChange(false); setError(null); };
  const startCreate = () => {
    setCreating(true); onDraftChange(true); setOpen(false); setName(""); setNewCode(""); setManualCode(false); setTouched(false); setError(null);
  };
  const save = async () => {
    setTouched(true);
    if (saving || disabled || formatError || !name.trim() || existing) return;
    setError(null); onBusyChange(true);
    try {
      const group = await createGroup({ code: candidate, name: name.trim() }).unwrap();
      setCreatedGroup(group); select(group.code);
    } catch (error) { setError(apiError(error)); onRetry?.(); }
    finally { onBusyChange(false); }
  };
  return (
    <div className="flex min-w-0 flex-col gap-1.5 text-sm text-slate-600">
      <span id={labelId}>Nhóm dịch vụ <span className="text-rose-500">*</span></span>
      <Popover modal open={open && !disabled && !saving} onOpenChange={next => { setOpen(next); if (next) setSearch(""); }}>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" role="combobox" aria-labelledby={labelId} aria-expanded={open} disabled={disabled || saving} className="h-auto min-h-10 w-full justify-between text-left font-normal">
            <span className="min-w-0 truncate">{selected ? `${selected.name} (${selected.code})` : value || <span className="text-slate-400">Chọn hoặc tìm nhóm</span>}</span>
            <ChevronsUpDown className="size-4 shrink-0 text-slate-400" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] p-0">
          <Command shouldFilter={false}>
            <CommandInput aria-label="Tìm nhóm dịch vụ" placeholder="Tìm theo tên hoặc mã nhóm…" value={search} onValueChange={setSearch} />
            {loading && <p role="status" className="p-3 text-xs">Đang tải nhóm…</p>}
            {loadError && <p role="alert" className="p-3 text-xs text-rose-600">Chưa tải được nhóm. <button type="button" onClick={onRetry} className="underline">Thử lại</button></p>}
            <CommandList className="max-h-56">
              <CommandEmpty>Không có nhóm phù hợp.</CommandEmpty>
              {matches.map(g => <CommandItem key={g.id} value={String(g.id)} onSelect={() => select(g.code)}>
                <Check className={`size-4 shrink-0 ${value === g.code ? "opacity-100" : "opacity-0"}`} />
                <span className="min-w-0"><span className="block break-words font-medium">{g.name}</span><span className="block break-all text-xs text-slate-400">{g.code}{!g.is_active ? " · Ngừng hoạt động" : ""}</span></span>
              </CommandItem>)}
            </CommandList>
          </Command>
          <div className="border-t p-2"><Button type="button" variant="ghost" className="w-full justify-start text-blue-600" onClick={startCreate}><Plus className="size-4" />Tạo nhóm dịch vụ mới</Button></div>
        </PopoverContent>
      </Popover>
      <p className="text-xs text-slate-400">Chọn nhóm có sẵn hoặc chủ động tạo nhóm mới.</p>
      {creating && <div className="mt-2 space-y-3 rounded-xl border border-blue-200 bg-blue-50/50 p-4">
        <p className="font-medium text-slate-900">Tạo nhóm dịch vụ mới</p>
        <label htmlFor={nameId} className="block space-y-1.5"><span>Tên nhóm *</span>
          <Input id={nameId} value={name} maxLength={255} placeholder="VD: Dọn dẹp" disabled={disabled || saving} onChange={e => { setName(e.target.value); if (!manualCode) setNewCode(suggestGroupCode(e.target.value)); setError(null); }} />
        </label>
        <label htmlFor={codeId} className="block space-y-1.5"><span>Mã nhóm *</span>
          <Input id={codeId} value={newCode} maxLength={50} placeholder="VD: DON_DEP" disabled={disabled || saving} onBlur={() => setTouched(true)} aria-invalid={Boolean((touched && formatError) || existing)} onChange={e => { setManualCode(true); setNewCode(e.target.value.toUpperCase()); setError(null); }} />
        </label>
        <p className="text-xs text-slate-500">3–50 ký tự: chữ A–Z, số và dấu _. Bắt đầu bằng chữ, không có __ hoặc _ ở cuối. Mã không thể đổi sau khi tạo.</p>
        {touched && formatError && <p role="alert" className="text-xs text-rose-600">{formatError}</p>}
        {existing && <div role="alert" className="text-xs text-rose-600">Mã nhóm đã tồn tại. {existing.is_active ? <button type="button" disabled={saving} className="font-medium underline" onClick={() => select(existing.code)}>Chọn nhóm này</button> : "Nhóm đã ngừng hoạt động; hãy dùng mã khác."}</div>}
        {error && <p role="alert" className="text-xs text-rose-600">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" size="sm" variant="outline" disabled={saving} onClick={() => { setCreating(false); onDraftChange(false); }}>Hủy</Button>
          <Button type="button" size="sm" disabled={disabled || saving || !name.trim() || !!formatError || !!existing} onClick={save}>{saving ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}Tạo và chọn nhóm</Button>
        </div>
        <p className="text-xs text-slate-500">Nhóm được lưu riêng và vẫn tồn tại nếu bạn hủy tạo dịch vụ.</p>
      </div>}
    </div>
  );
}
