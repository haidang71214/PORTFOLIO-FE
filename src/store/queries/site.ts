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
  }),
});

export const { useGetFestivalsQuery, useSetFestivalMutation } = siteApi;
