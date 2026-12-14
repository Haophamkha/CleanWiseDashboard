const complaintDate = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

export function formatComplaintDate(value: string) {
  return complaintDate.format(new Date(value));
}

const complaintDateOnly = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh",
});

export function formatComplaintDateOnly(value: string) {
  return complaintDateOnly.format(new Date(value));
}
