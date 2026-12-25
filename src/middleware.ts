import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { BASE_URL } from "@/constants";
import { proEndpoint } from "@/constants/endpoints";

const ADMIN_PAGES = ["/", "/users", "/portfolios", "/templates", "/tech", "/festivals", "/address"];

const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/;
const KEEP_MS = 60_000;
const known = new Map<string, { page: OwnPage | null; until: number }>();
interface OwnPage { slug: string; host: string }

/** Portfolio gắn với tên miền này. Nhớ một phút để không hỏi máy chủ ở mỗi lượt mở */
async function pageOf(host: string): Promise<OwnPage | null> {
  const kept = known.get(host);
  if (kept && kept.until > Date.now()) return kept.page;
  let page = kept?.page ?? null;
  try {
    const response = await fetch(`${BASE_URL}${proEndpoint.FIND_DOMAIN(host)}`, { cache: "no-store", signal: AbortSignal.timeout(3000) });
    if (response.ok) page = (await response.json()).data;
    else if (response.status === 404) page = null;
  } catch {
    // Máy chủ chưa trả lời thì dùng câu trả lời cũ
  }
  if (known.size > 5000) known.clear();
  known.set(host, { page, until: Date.now() + KEEP_MS });
  return page;
}

/** Tên miền riêng chỉ mở đúng một portfolio. Đăng nhập và quản trị chỉ có ở địa chỉ chính */
function ownDomain(request: NextRequest, page: OwnPage, host: string) {
  const url = request.nextUrl.clone();
  if (host !== page.host) {
    url.hostname = page.host;
    return NextResponse.redirect(url, 308);
  }
  // Tranh, phông và các tệp khác của trang
  if (/^\/(_next|art)\/|\.[a-z0-9]{2,5}$/i.test(url.pathname)) return NextResponse.next();
  const inside = { "/": "", "/pdf": "/pdf", "/game": "/game" }[url.pathname.replace(/(.)\/$/, "$1")];
  if (inside === undefined) {
    url.pathname = url.pathname.match(`^/p/${page.slug}(/pdf|/game)$`)?.[1] ?? "/";
    url.search = "";
    return NextResponse.redirect(url);
  }
  url.pathname = `/p/${page.slug}${inside}`;
  const response = NextResponse.rewrite(url);
  // Không ép các tên miền con khác của chủ trang phải có HTTPS
  response.headers.set("Strict-Transport-Security", "max-age=31536000");
  return response;
}

export async function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const host = request.headers.get("host") || "";

  // Parse admin hosts from env
  const adminHostsEnv =
    process.env.NEXT_PUBLIC_ADMIN_HOSTS || "admin.localhost,admin.lawoh.click";
  const adminHosts = adminHostsEnv.split(",").map((h) => h.trim());

  // Clean host (remove port if any, e.g., admin.localhost:3000 -> admin.localhost)
  const cleanHost = host.split(":")[0];
  const isAdminSubdomain = adminHosts.includes(cleanHost);

  if (!isAdminSubdomain && !LOCAL.test(cleanHost)) {
    const page = await pageOf(cleanHost.toLowerCase());
    if (page) return ownDomain(request, page, cleanHost.toLowerCase());
  }

  if (isAdminSubdomain) {
    const cookieName =
      process.env.NEXT_PUBLIC_ACCESS_TOKEN ||
      "portfolio_access_tadasdasdazxzxczxcken";
    const hasToken = request.cookies.has(cookieName);

    // 1. If accessing auth paths
    if (url.pathname.startsWith("/auth")) {
      if (url.pathname === "/auth/login") {
        if (hasToken) {
          url.pathname = "/";
          return NextResponse.redirect(url);
        }
        url.pathname = "/auth/admin-login";
        return NextResponse.rewrite(url);
      }
      return NextResponse.next();
    }

    // 2. If not logged in
    if (!hasToken) {
      url.pathname = "/auth/login";
      return NextResponse.redirect(url);
    }

    // 3. If logged in, block user-only paths
    if (url.pathname.startsWith("/manager/portfolio")) {
      url.pathname = "/";
      return NextResponse.redirect(url);
    }

    // 4. Chỉ các trang quản trị mới đổi sang /admin. Tranh, trình ghép và link /p/ giữ nguyên
    if (ADMIN_PAGES.includes(url.pathname)) {
      url.pathname = `/admin${url.pathname}`;
      return NextResponse.rewrite(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
