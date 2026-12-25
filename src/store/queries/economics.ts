import type { PortfolioData } from "@/builder/types";
import { economicsEndpoint } from "@/constants/endpoints";
import { baseApi } from "../base";

type Achievement = PortfolioData["achievements"][number];
type Research = PortfolioData["research"][number];
type Input = Record<string, string | null>;

export const economicsApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getAchievements: builder.query<Achievement[], string>({ query: (userId) => economicsEndpoint.ACHIEVEMENTS_OF(userId), providesTags: ["Achievements"] }),
    saveAchievement: builder.mutation<Achievement, { id?: string; body: Input }>({
      query: ({ id, body }) => ({ url: id ? economicsEndpoint.ACHIEVEMENT(id) : economicsEndpoint.ACHIEVEMENTS, method: id ? "PATCH" : "POST", body }),
      invalidatesTags: ["Achievements"],
    }),
    deleteAchievement: builder.mutation<unknown, string>({ query: (id) => ({ url: economicsEndpoint.ACHIEVEMENT(id), method: "DELETE" }), invalidatesTags: ["Achievements"] }),
    getResearch: builder.query<Research[], string>({ query: (userId) => economicsEndpoint.RESEARCH_OF(userId), providesTags: ["Research"] }),
    saveResearch: builder.mutation<Research, { id?: string; body: Input }>({
      query: ({ id, body }) => ({ url: id ? economicsEndpoint.RESEARCH(id) : economicsEndpoint.RESEARCHES, method: id ? "PATCH" : "POST", body }),
      invalidatesTags: ["Research"],
    }),
    deleteResearch: builder.mutation<unknown, string>({ query: (id) => ({ url: economicsEndpoint.RESEARCH(id), method: "DELETE" }), invalidatesTags: ["Research"] }),
  }),
});

export const {
  useGetAchievementsQuery, useSaveAchievementMutation, useDeleteAchievementMutation,
  useGetResearchQuery, useSaveResearchMutation, useDeleteResearchMutation,
} = economicsApi;
