import { projectEndpoint } from "@/constants/endpoints";
import { baseApi } from "../base";

export interface TechStack { id: string; name: string; icon_url?: string | null }
export interface Project {
  id: string;
  title: string;
  description: string | null;
  thumbnail: string | null;
  demo_url: string | null;
  github_url_fe: string | null;
  github_url_be: string | null;
  order_index: number | null;
  is_active: boolean | null;
}
export interface ProjectDetail extends Project {
  project_images: { id: string; image_url: string; display_order: number | null }[];
  project_tech_stack: { tech_stack: TechStack | null }[];
}
export type ProjectInput = Partial<Pick<Project, "title" | "description" | "demo_url" | "github_url_fe" | "github_url_be" | "order_index" | "is_active">> & { image?: File };

const toForm = (input: ProjectInput) => {
  const form = new FormData();
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined || value === null) continue;
    form.append(key, value instanceof File ? value : String(value));
  }
  return form;
};

export const projectsApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getMyProjects: builder.query<Project[], string>({
      query: (userId) => projectEndpoint.OF_USER(userId),
      providesTags: ["Projects"],
    }),
    getProject: builder.query<ProjectDetail, string>({
      query: (id) => projectEndpoint.ONE(id),
      providesTags: ["Projects"],
    }),
    getTechStacks: builder.query<TechStack[], void>({ query: () => projectEndpoint.TECH_STACKS, providesTags: ["TechStacks"] }),
    // Quản trị: không có id là thêm mới
    saveTechStack: builder.mutation<TechStack, { id?: string; name: string; image?: File }>({
      query: ({ id, name, image }) => {
        if (!image) return { url: projectEndpoint.MANAGE_TECH(id), method: id ? "PATCH" : "POST", body: { name } };
        const form = new FormData();
        form.append("name", name);
        form.append("image", image);
        return { url: projectEndpoint.MANAGE_TECH(id), method: id ? "PATCH" : "POST", body: form };
      },
      invalidatesTags: ["TechStacks", "Projects"],
    }),
    createProject: builder.mutation<Project, ProjectInput>({
      query: (input) => ({ url: projectEndpoint.CREATE, method: "POST", body: toForm(input) }),
      invalidatesTags: ["Projects"],
    }),
    updateProject: builder.mutation<Project, { id: string } & ProjectInput>({
      query: ({ id, ...input }) => ({ url: projectEndpoint.ONE(id), method: "PATCH", body: toForm(input) }),
      invalidatesTags: ["Projects"],
    }),
    deleteProject: builder.mutation<unknown, string>({
      query: (id) => ({ url: projectEndpoint.ONE(id), method: "DELETE" }),
      invalidatesTags: ["Projects"],
    }),
    addProjectImage: builder.mutation<unknown, { id: string; image: File; order: number }>({
      query: ({ id, image, order }) => {
        const form = new FormData();
        form.append("image", image);
        form.append("display_order", String(order));
        return { url: projectEndpoint.IMAGE(id), method: "POST", body: form };
      },
      invalidatesTags: ["Projects"],
    }),
    removeProjectImage: builder.mutation<unknown, string>({
      query: (id) => ({ url: projectEndpoint.IMAGE(id), method: "DELETE" }),
      invalidatesTags: ["Projects"],
    }),
    setProjectTech: builder.mutation<unknown, { id: string; techId: string; on: boolean }>({
      query: ({ id, techId, on }) => ({ url: projectEndpoint.TECH(id, techId), method: on ? "POST" : "DELETE" }),
      invalidatesTags: ["Projects"],
    }),
  }),
});

export const {
  useGetMyProjectsQuery, useGetProjectQuery, useGetTechStacksQuery, useCreateProjectMutation, useUpdateProjectMutation,
  useDeleteProjectMutation, useAddProjectImageMutation, useRemoveProjectImageMutation, useSetProjectTechMutation, useSaveTechStackMutation,
} = projectsApi;
