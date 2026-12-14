import { baseApi } from "@/store/baseApi";
import type {
  Complaint,
  ComplaintSLAManagementRequest,
  ComplaintDetail,
  ComplaintPreview,
  ComplaintWorkflowRequest,
  GetComplaintsParams,
  GetComplaintPreviewParams,
  ResolveComplaintRequest,
} from "@/types/Complaint";

const BASE_PATH = "/api/admin/complaints";
type ComplaintSlaSummary = { due_soon: number; overdue: number; completed_late: number; today_total: number; today_date: string };

const unwrapResponse = <T>(response: unknown): T => {
  if (response && typeof response === "object" && "data" in response) {
    const level1 = (response as { data?: unknown }).data;

    if (level1 && typeof level1 === "object" && "data" in level1) {
      return (level1 as { data?: T }).data as T;
    }

    return level1 as T;
  }

  return response as T;
};

export const complaintApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getComplaintSlaSummary: builder.query<ComplaintSlaSummary, void>({
      query: () => ({ url: `${BASE_PATH}/sla-summary/`, method: "GET" }),
      transformResponse: unwrapResponse<ComplaintSlaSummary>,
      providesTags: [{ type: "Complaints", id: "LIST" }],
    }),
    manageComplaintSla: builder.mutation<ComplaintDetail, ComplaintSLAManagementRequest>({
      query: ({ id, ...data }) => ({ url: `${BASE_PATH}/${id}/sla/`, method: "POST", data }),
      transformResponse: unwrapResponse<ComplaintDetail>,
      invalidatesTags: (_result, error, { id }) => error ? [] : [{ type: "Complaints", id }, { type: "Complaints", id: "LIST" }],
    }),
    getComplaints: builder.query<Complaint[], GetComplaintsParams | void>({
      query: (params) => ({
        url: `${BASE_PATH}/`,
        method: "GET",
        params: params ?? undefined,
      }),

      transformResponse: (response: unknown) =>
        unwrapResponse<Complaint[]>(response),

      providesTags: (result) =>
        result
          ? [
              ...result.map((complaint) => ({
                type: "Complaints" as const,
                id: complaint.id,
              })),
              {
                type: "Complaints" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "Complaints" as const,
                id: "LIST",
              },
            ],
    }),

    getComplaintDetail: builder.query<ComplaintDetail, number>({
      query: (id) => ({
        url: `${BASE_PATH}/${id}/`,
        method: "GET",
      }),

      transformResponse: (response: unknown) =>
        unwrapResponse<ComplaintDetail>(response),

      providesTags: (_result, _error, id) => [
        {
          type: "Complaints",
          id,
        },
      ],
    }),

    getComplaintPreview: builder.query<
      ComplaintPreview,
      GetComplaintPreviewParams
    >({
      query: ({ id, ...params }) => ({
        url: `${BASE_PATH}/${id}/preview/`,
        method: "GET",
        params,
      }),

      transformResponse: (response: unknown) =>
        unwrapResponse<ComplaintPreview>(response),

      keepUnusedDataFor: 0,
    }),

    updateComplaintWorkflow: builder.mutation<ComplaintDetail, ComplaintWorkflowRequest>({
      query: ({ id, ...data }) => ({ url: `${BASE_PATH}/${id}/workflow/`, method: "POST", data }),
      transformResponse: unwrapResponse<ComplaintDetail>,
      invalidatesTags: (result, _error, { id }) => [
        { type: "Complaints", id }, { type: "Complaints", id: "LIST" },
        ...(result ? [
          { type: "Bookings" as const, id: result.booking },
          { type: "Bookings" as const, id: "LIST" },
          { type: "Bookings" as const, id: `TIMELINE-${result.booking}` },
          { type: "Wallets" as const, id: "LIST" },
          { type: "Wallets" as const, id: "TARGETS" },
          { type: "Vouchers" as const, id: "LIST" },
        ] : []),
      ],
    }),
    resolveComplaint: builder.mutation<
      ComplaintDetail,
      ResolveComplaintRequest
    >({
      query: ({ id, ...data }) => ({
        url: `${BASE_PATH}/${id}/resolve/`,
        method: "POST",
        data,
      }),

      transformResponse: (response: unknown) =>
        unwrapResponse<ComplaintDetail>(response),

      // Khi xử lý kèm hoàn tiền, đơn (refunded_amount, trạng thái thanh toán,
      // lịch sử) và danh sách giao dịch ví đều thay đổi nên cần tải lại.
      invalidatesTags: (result, _error, { id }) => [
        { type: "Complaints", id: "DISCIPLINE" },
        {
          type: "Complaints",
          id,
        },
        {
          type: "Complaints",
          id: "LIST",
        },
        ...(result
          ? [
              { type: "Bookings" as const, id: result.booking },
              { type: "Bookings" as const, id: `TIMELINE-${result.booking}` },
            ]
          : []),
        { type: "Bookings", id: "LIST" },
        { type: "Wallets", id: "LIST" },
        { type: "Wallets", id: "TARGETS" },
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetComplaintSlaSummaryQuery,
  useManageComplaintSlaMutation,
  useUpdateComplaintWorkflowMutation,
  useGetComplaintsQuery,
  useGetComplaintDetailQuery,
  useGetComplaintPreviewQuery,
  useResolveComplaintMutation,
} = complaintApi;
