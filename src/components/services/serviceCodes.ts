export function serviceCodeError(value: string): string | null {
  const code = value.trim().toUpperCase();
  if (code.length < 3 || code.length > 50) return "Mã phải dài từ 3 đến 50 ký tự.";
  if (!/^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/.test(code))
    return "Bắt đầu bằng chữ A–Z; chỉ dùng chữ không dấu, số và dấu _. Không có dấu cách, __ hoặc _ ở cuối.";
  return null;
}

export function suggestGroupCode(name: string): string {
  return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "D")
    .toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 50).replace(/_+$/g, "");
}
