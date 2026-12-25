import type { CustomComponent, Design, EditorPage, PageDoc, PortfolioData } from "@/builder/types";
import { builderEndpoint } from "@/constants/endpoints";
import type { AppDispatch } from "..";
import { baseApi } from "../base";

const fileForm = (file: File, name?: string) => {
  const form = new FormData();
  form.append("file", file);
  if (name) form.append("name", name);
  return form;
};

/** Trạng thái trang (link, bật tắt, lần xuất bản) phải đổi ngay trên màn hình sau khi server nhận */
async function keepPage(_: unknown, { dispatch, queryFulfilled }: { dispatch: AppDispatch; queryFulfilled: Promise<{ data: EditorPage }> }) {
  try {
    const { data } = await queryFulfilled;
    dispatch(builderApi.util.updateQueryData("getMyPage", undefined, () => data));
  } catch {
    // Nơi gọi đã báo lỗi cho người dùng
  }
}

export const builderApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getMyPage: builder.query<EditorPage, void>({
      query: () => builderEndpoint.PAGE,
      providesTags: ["Page"],
      // Mỗi lần mở trình ghép phải lấy bản mới nhất, bản cũ sẽ bị từ chối khi lưu
      keepUnusedDataFor: 0,
    }),
    getMyPageData: builder.query<PortfolioData, void>({
      query: () => builderEndpoint.DATA,
      providesTags: ["PageData", "Profile", "Skills", "Certificates", "Experiences", "Articles", "Projects", "Achievements", "Research", "User"],
    }),
    saveDraft: builder.mutation<EditorPage, { doc: PageDoc; version: number }>({
      query: (body) => ({ url: builderEndpoint.PAGE, method: "PUT", body }),
      onQueryStarted: keepPage,
    }),
    publishPage: builder.mutation<EditorPage, { version: number }>({
      query: (body) => ({ url: builderEndpoint.PUBLISH, method: "POST", body }),
      onQueryStarted: keepPage,
    }),
    savePageSettings: builder.mutation<EditorPage, { slug?: string; isPublic?: boolean; countVisits?: boolean }>({
      query: (body) => ({ url: builderEndpoint.SETTINGS, method: "PATCH", body }),
      onQueryStarted: keepPage,
    }),
    uploadPageImage: builder.mutation<{ url: string }, File>({
      query: (file) => ({ url: builderEndpoint.IMAGES, method: "POST", body: fileForm(file) }),
    }),
    getMyComponents: builder.query<CustomComponent[], void>({
      query: () => builderEndpoint.COMPONENTS,
      providesTags: ["Components"],
    }),
    createComponent: builder.mutation<CustomComponent, { name: string; design: Design }>({
      query: (body) => ({ url: builderEndpoint.COMPONENTS, method: "POST", body }),
      invalidatesTags: ["Components"],
    }),
    uploadComponent: builder.mutation<CustomComponent, { file: File; name: string }>({
      query: ({ file, name }) => ({ url: builderEndpoint.UPLOAD_COMPONENT, method: "POST", body: fileForm(file, name) }),
      invalidatesTags: ["Components"],
    }),
    updateComponent: builder.mutation<CustomComponent, { id: string; name: string; design?: Design }>({
      query: ({ id, ...body }) => ({ url: builderEndpoint.COMPONENT(id), method: "PATCH", body }),
      invalidatesTags: ["Components"],
    }),
    deleteComponent: builder.mutation<unknown, string>({
      query: (id) => ({ url: builderEndpoint.COMPONENT(id), method: "DELETE" }),
      invalidatesTags: ["Components"],
    }),
  }),
});

export const {
  useGetMyPageQuery,
  useGetMyPageDataQuery,
  useSaveDraftMutation,
  usePublishPageMutation,
  useSavePageSettingsMutation,
  useUploadPageImageMutation,
  useGetMyComponentsQuery,
  useCreateComponentMutation,
  useUploadComponentMutation,
  useUpdateComponentMutation,
  useDeleteComponentMutation,
} = builderApi;
