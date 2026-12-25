import { statsEndpoint } from "@/constants/endpoints";
import { baseApi } from "../base";

export interface Tally { key: string; count: number }
export interface VisitReport {
  /** Gói thường chỉ xem được 7 ngày gần nhất */
  pro: boolean;
  counting: boolean;
  published: boolean;
  days: { day: string; visits: number; visitors: number }[];
  hours: { hour: number; count: number }[];
  /** Theo thứ tự trên trang */
  sections: { id: string; type: string; variant: string; title: string; seconds: number }[];
  sources: Tally[];
  devices: Tally[];
}

export const statsApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getMyStats: builder.query<VisitReport, number>({
      query: (days) => `${statsEndpoint.MINE}?days=${days}`,
      providesTags: ["Stats"],
      keepUnusedDataFor: 30,
    }),
    clearMyStats: builder.mutation<unknown, void>({
      query: () => ({ url: statsEndpoint.MINE, method: "DELETE" }),
      invalidatesTags: ["Stats"],
    }),
  }),
});

export const { useGetMyStatsQuery, useClearMyStatsMutation } = statsApi;
