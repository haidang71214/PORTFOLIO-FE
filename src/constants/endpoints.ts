// ============================================
// AUTH ENDPOINTS - theo Swagger API docs
// ============================================
export const authEndpoint = {
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  REGISTER_CODE: "/auth/register-code",
  FORGOT_PASSWORD: "/auth/forgotPass",
  RESET_PASSWORD: "/auth/reset-pass",
  LOGOUT: "/auth/logout",
  EXTEND_TOKEN: "/auth/extend-token",
  GOOGLE_LOGIN: "/auth/google-login",
  CONFIRM_EMAIL: "/auth/confirm-email",
  CONFIRM_PASSWORD_CHANGE: "/auth/confirm-password-change",
  CHANGE_PASSWORD: "/auth/change-password",
  GET_ME: "/auth/me",
  UPDATE_ME: "/users/me",
} as const;

// ============================================
// PROFILE ENDPOINTS
// ============================================
export const profileEndpoint = {
  // Portfolio
  GET_PROFILE:          (id: string)     => `/profile/${id}`,
  UPDATE_MY_PORTFOLIO:                      "/profile/me/portfolio",

  // Theme
  CHANGE_MY_THEME:                          "/profile/me/theme",
  ADMIN_CHANGE_THEME:   (userId: string) => `/profile/admin/theme/${userId}`,

  // Skills
  GET_SKILLS:           (userId: string) => `/profile/skill/${userId}`,
  CREATE_MY_SKILL:                          "/profile/me/skills",
  UPDATE_MY_SKILL:      (id: string)     => `/profile/me/skills/${id}`,
  ADMIN_UPSERT_SKILL:                       "/profile/manage/skills",   // ?id=&userId=
  DELETE_SKILL:         (id: string)     => `/profile/skill/${id}`,

  // Certificates
  GET_CERTIFICATES:     (userId: string) => `/profile/certificate/${userId}`,
  GET_CERT_DETAIL:      (id: string)     => `/profile/certificate/detail/${id}`,
  CREATE_CERT:                              "/profile/certificate",
  UPDATE_CERT:                              "/profile/certificate",
  DELETE_CERT:          (id: string)     => `/profile/certificate/${id}`,
  ADMIN_CREATE_CERT:    (userId: string) => `/profile/manage/certificate/${userId}`,
  ADMIN_UPDATE_CERT:    (userId: string) => `/profile/manage/certificate/${userId}`,
  ADMIN_DELETE_CERT:    (id: string)     => `/profile/manage/certificate/${id}`,

  // Experience
  GET_EXPERIENCES:      (userId: string) => `/profile/experience/${userId}`,
  GET_EXP_DETAIL:       (id: string)     => `/profile/experience/detail/${id}`,
  CREATE_EXP:                               "/profile/experience",
  UPDATE_EXP:                               "/profile/experience",
  DELETE_EXP:           (id: string)     => `/profile/experience/${id}`,
  ADMIN_CREATE_EXP:     (userId: string) => `/profile/manage/experience/${userId}`,
  ADMIN_UPDATE_EXP:     (userId: string) => `/profile/experience/${userId}`,
  ADMIN_DELETE_EXP:     (id: string)     => `/profile/manager/experience/${id}`,
} as const;

// ============================================
// TEMPLATES (themes) ENDPOINTS
// ============================================
export const statsEndpoint = {
  VISIT: (slug: string) => `/stats/p/${encodeURIComponent(slug)}/visit`,
  READ: (slug: string) => `/stats/p/${encodeURIComponent(slug)}/read`,
  MINE: "/stats/me",
};

export const proEndpoint = {
  MINE: "/pro/me",
  DOMAIN: "/pro/domain",
  CHECK_DOMAIN: "/pro/domain/check",
  ADMIN_PLAN: (userId: string) => `/pro/admin/users/${userId}`,
  FIND_DOMAIN: (host: string) => `/domains/page/${encodeURIComponent(host)}`,
};

export const siteEndpoint = {
  FESTIVALS: "/site/festivals",
  ADDRESS: "/site/address",
  ADMIN_ADDRESS: "/site/admin/address",
  ADMIN_FESTIVAL: (id: string) => `/site/admin/festivals/${id}`,
};

export const templatesEndpoint = {
  GET_ALL: "/templates",
  GET_ONE: (id: string) => `/templates/${id}`,
  ADMIN_GRANT: "/templates/admin/grant",
  GET_OWNED: "/templates/me/owned",
} as const;

// ============================================
// JOURNALIST ENDPOINTS
// ============================================
export const journalistEndpoint = {
  // Public GET
  GET_ARTICLES:          (userId: string) => `/journalist/articles/user/${userId}`,
  GET_ARTICLE_DETAIL:    (id: string)     => `/journalist/articles/${id}`,

  // User mutations
  CREATE_ARTICLE:                            "/journalist/articles",
  UPDATE_ARTICLE:        (id: string)     => `/journalist/articles/${id}`,
  DELETE_ARTICLE:        (id: string)     => `/journalist/articles/${id}`,

  // Admin mutations
  ADMIN_CREATE_ARTICLE:  (userId: string) => `/journalist/manage/articles/${userId}`,
  ADMIN_UPDATE_ARTICLE:  (id: string)     => `/journalist/manage/articles/${id}`,
  ADMIN_DELETE_ARTICLE:  (id: string)     => `/journalist/manage/articles/${id}`,
} as const;


// ============================================
// ECONOMICS ENDPOINTS (thành tựu bằng số liệu, nghiên cứu)
// ============================================
export const economicsEndpoint = {
  ACHIEVEMENTS:                             "/economics/achievements",
  ACHIEVEMENTS_OF:      (userId: string) => `/economics/achievements/user/${userId}`,
  ACHIEVEMENT:          (id: string)     => `/economics/achievements/${id}`,
  RESEARCHES:                               "/economics/research",
  RESEARCH_OF:          (userId: string) => `/economics/research/user/${userId}`,
  RESEARCH:             (id: string)     => `/economics/research/${id}`,
} as const;

// ============================================
// PROJECT ENDPOINTS
// ============================================
export const projectEndpoint = {
  CREATE:                                   "/technology/project",
  ONE:                  (id: string)     => `/technology/project/${id}`,
  OF_USER:              (userId: string) => `/technology/project/user/${userId}`,
  IMAGE:                (id: string)     => `/technology/project/images/${id}`,
  TECH_STACKS:                              "/technology/techStack",
  MANAGE_TECH:          (id = "") => `/technology/manage/techStack${id && `/${id}`}`,
  TECH:                 (id: string, techId: string) => `/technology/project/${id}/techStack/${techId}`,
} as const;

// ============================================
// BUILDER ENDPOINTS (trang ghép từ các khối)
// ============================================
export const builderEndpoint = {
  PAGE:                                     "/builder/page",
  PUBLISH:                                  "/builder/page/publish",
  SETTINGS:                                 "/builder/page/settings",
  DATA:                                     "/builder/data",
  IMAGES:                                   "/builder/images",
  COMPONENTS:                               "/builder/components",
  UPLOAD_COMPONENT:                         "/builder/components/upload",
  COMPONENT:            (id: string)     => `/builder/components/${id}`,
  PUBLIC_PAGE:          (slug: string)   => `/builder/p/${encodeURIComponent(slug)}`,
} as const;
