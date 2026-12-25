import { siteEndpoint } from "@/constants/endpoints";
import type { FestivalChoice, FestivalChoices, FestivalId } from "@/festival/dates";
import { baseApi } from "../base";

export const siteApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getFestivals: builder.query<FestivalChoices, void>({
      query: () => ({ url: siteEndpoint.FESTIVALS, method: "GET" }),
      providesTags: ["Festivals"],
    }),
    setFestival: builder.mutation<FestivalChoices, { id: FestivalId; choice: FestivalChoice }>({
      query: ({ id, choice }) => ({ url: siteEndpoint.ADMIN_FESTIVAL(id), method: "PUT", body: choice }),
      invalidatesTags: ["Festivals"],
    }),
    getAddress: builder.query<string, void>({
      query: () => siteEndpoint.ADDRESS,
      transformResponse: ({ address }: { address: string }) => address,
      providesTags: ["Address"],
    }),
    setAddress: builder.mutation<{ address: string }, string>({
      query: (address) => ({ url: siteEndpoint.ADMIN_ADDRESS, method: "PUT", body: { address } }),
      invalidatesTags: ["Address"],
    }),
  }),
});

export const { useGetFestivalsQuery, useSetFestivalMutation, useGetAddressQuery, useSetAddressMutation } = siteApi;
