import {
  useCreateCertMutation, useCreateExpMutation, useCreateMySkillMutation, useDeleteCertMutation, useDeleteExpMutation, useDeleteSkillMutation,
  useGetCertificatesQuery, useGetExperiencesQuery, useGetSkillsQuery, useUpdateCertMutation, useUpdateExpMutation, useUpdateMySkillMutation,
} from "@/store/queries/profile";
import { useCreateArticleMutation, useDeleteArticleMutation, useGetArticlesQuery, useUpdateArticleMutation } from "@/store/queries/journalist";
import {
  useDeleteAchievementMutation, useDeleteResearchMutation, useGetAchievementsQuery, useGetResearchQuery, useSaveAchievementMutation, useSaveResearchMutation,
} from "@/store/queries/economics";
import type { JournalistCategory } from "@/types";
import { achievementRow, articleRow, certificateRow, experienceRow, researchRow, skillRow, type CollectionId, type Row, type Values } from "./collections";

interface Source { rows?: Row[]; error: unknown; save: (id: string | undefined, values: Values, image?: File) => Promise<unknown>; remove: (id: string) => Promise<unknown> }

/** Ô để trống gửi null để server xoá giá trị cũ */
const orNull = (values: Values) => Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value || null]));

/** Mỗi loại dữ liệu có API riêng, ở đây gom về cùng một cách đọc, lưu, xoá */
export function useCollection(id: CollectionId, userId: string): Source {
  const skip = (one: CollectionId) => ({ skip: !userId || id !== one });
  const skills = useGetSkillsQuery(userId, skip("skills"));
  const experiences = useGetExperiencesQuery(userId, skip("experiences"));
  const certificates = useGetCertificatesQuery(userId, skip("certificates"));
  const articles = useGetArticlesQuery(userId, skip("articles"));
  const achievements = useGetAchievementsQuery(userId, skip("achievements"));
  const research = useGetResearchQuery(userId, skip("research"));
  const [createSkill] = useCreateMySkillMutation(), [updateSkill] = useUpdateMySkillMutation(), [deleteSkill] = useDeleteSkillMutation();
  const [createExp] = useCreateExpMutation(), [updateExp] = useUpdateExpMutation(), [deleteExp] = useDeleteExpMutation();
  const [createCert] = useCreateCertMutation(), [updateCert] = useUpdateCertMutation(), [deleteCert] = useDeleteCertMutation();
  const [createArticle] = useCreateArticleMutation(), [updateArticle] = useUpdateArticleMutation(), [deleteArticle] = useDeleteArticleMutation();
  const [saveAchievement] = useSaveAchievementMutation(), [deleteAchievement] = useDeleteAchievementMutation();
  const [saveResearch] = useSaveResearchMutation(), [deleteResearch] = useDeleteResearchMutation();

  switch (id) {
    case "skills": return {
      rows: skills.data?.map(skillRow), error: skills.error, remove: (one) => deleteSkill(one).unwrap(),
      save: (one, v) => {
        const body = { name: v.name, category: v.category, level: v.level ? Number(v.level) : one ? null : undefined };
        return one ? updateSkill({ skillId: one, body }).unwrap() : createSkill(body).unwrap();
      },
    };
    case "experiences": return {
      rows: experiences.data?.map(experienceRow), error: experiences.error, remove: (one) => deleteExp(one).unwrap(),
      save: (one, v) => {
        const body = { company_name: v.company_name, position: v.position, start_date: v.start_date, end_date: v.end_date || undefined, description: v.description };
        return one ? updateExp({ id: one, ...body }).unwrap() : createExp(body).unwrap();
      },
    };
    case "certificates": return {
      rows: certificates.data?.map(certificateRow), error: certificates.error, remove: (one) => deleteCert(one).unwrap(),
      save: (one, v, image) => {
        const body = { name: v.name, organization: v.organization, issue_date: v.issue_date, expiration_date: v.expiration_date, credential_id: v.credential_id, credential_url: v.credential_url, image };
        return one ? updateCert({ id: one, ...body }).unwrap() : createCert(body).unwrap();
      },
    };
    case "articles": return {
      rows: articles.data?.map(articleRow), error: articles.error, remove: (one) => deleteArticle(one).unwrap(),
      save: (one, v, image) => {
        const category = v.category as JournalistCategory | "";
        const body = { title: v.title, contentUrl: v.contentUrl, publisherName: v.publisherName, image };
        return one
          ? updateArticle({ id: one, ...body, summary: v.summary, category, publishedAt: v.publishedAt }).unwrap()
          : createArticle({ ...body, summary: v.summary || undefined, category: category || undefined, publishedAt: v.publishedAt || undefined }).unwrap();
      },
    };
    case "achievements": return {
      rows: achievements.data?.map(achievementRow), error: achievements.error, remove: (one) => deleteAchievement(one).unwrap(),
      save: (one, v) => saveAchievement({ id: one, body: orNull(v) }).unwrap(),
    };
    case "research": return {
      rows: research.data?.map(researchRow), error: research.error, remove: (one) => deleteResearch(one).unwrap(),
      save: (one, v) => saveResearch({ id: one, body: orNull(v) }).unwrap(),
    };
  }
}
