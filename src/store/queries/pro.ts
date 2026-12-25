import { proEndpoint } from "@/constants/endpoints";
import { baseApi } from "../base";

export interface OwnDomain {
  host: string;
  verified: boolean;
  /** Đã trỏ về máy chủ của web */
  pointing: boolean;
  txt: { name: string; value: string };
  /** Trống khi web chưa lên mạng */
  target: { host: string; ip: string } | "";
}
export interface Plan {
  pro: boolean;
  until: string | null;
  domain: OwnDomain | null;
}

export const proApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getMyPlan: builder.query<Plan, void>({
      query: () => proEndpoint.MINE,
      providesTags: ["Plan"],
    }),
    claimDomain: builder.mutation<Plan, string>({
      query: (host) => ({ url: proEndpoint.DOMAIN, method: "PUT", body: { host } }),
      invalidatesTags: ["Plan", "Page"],
    }),
    checkDomain: builder.mutation<Plan, void>({
      query: () => ({ url: proEndpoint.CHECK_DOMAIN, method: "POST" }),
      invalidatesTags: ["Plan", "Page"],
    }),
    removeDomain: builder.mutation<Plan, void>({
      query: () => ({ url: proEndpoint.DOMAIN, method: "DELETE" }),
      invalidatesTags: ["Plan", "Page"],
    }),
    setPlan: builder.mutation<unknown, { userId: string; until: string | null }>({
      query: ({ userId, until }) => ({ url: proEndpoint.ADMIN_PLAN(userId), method: "PUT", body: { until } }),
      invalidatesTags: ["User"],
    }),
  }),
});

export const { useGetMyPlanQuery, useClaimDomainMutation, useCheckDomainMutation, useRemoveDomainMutation, useSetPlanMutation } = proApi;
