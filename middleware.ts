import { NextRequest, NextResponse } from "next/server";

const GATE_COOKIE = "scmc_dev_gate";
const GATE_TTL_SECONDS = 60 * 60 * 24;

function notFoundResponse(invalidCode = false) {
  return new NextResponse(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="color-scheme" content="dark light"><title>Page not found</title><style>*,*::before,*::after{box-sizing:border-box}html,body{min-height:100%;margin:0}body{display:grid;min-height:100dvh;place-items:center;padding:24px;background:#f7f9f8;color:#18231f;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}.not-found{width:min(100%,440px);text-align:center}.code{margin:0;color:#0c5d49;font-size:clamp(64px,16vw,88px);font-weight:700;letter-spacing:-.08em;line-height:1}.title{margin:18px 0 0;font-size:22px;font-weight:600;letter-spacing:-.03em}.home{display:inline-flex;min-height:42px;align-items:center;justify-content:center;margin-top:24px;padding:0 17px;border:1px solid rgba(12,93,73,.18);border-radius:12px;background:#fff;color:#0c5d49;font-size:13px;font-weight:600;text-decoration:none;transition:background .18s ease,transform .18s ease}.home:hover{transform:translateY(-1px);background:#eef7f3}.developer{margin-top:42px;color:#7a8882;font-size:11px}.developer summary{display:inline-block;cursor:pointer;list-style:none;opacity:.72;transition:opacity .18s ease}.developer summary::-webkit-details-marker{display:none}.developer summary:hover{opacity:1}.developer form{display:flex;gap:8px;margin:14px auto 0}.developer input{width:100%;min-width:0;height:42px;padding:0 12px;border:1px solid rgba(12,93,73,.2);border-radius:10px;background:#fff;color:#18231f;font:inherit;font-size:13px;outline:none}.developer input:focus{border-color:#0c8c68;box-shadow:0 0 0 3px rgba(16,185,129,.12)}.developer button{flex:0 0 auto;height:42px;padding:0 14px;border:0;border-radius:10px;background:#0c5d49;color:#fff;font:inherit;font-size:12px;font-weight:600;cursor:pointer}.error{margin:10px 0 0;color:#a43d50;font-size:12px}@media(prefers-color-scheme:dark){body{background:#07100e;color:#f3f7f5}.code{color:#65d6aa}.home{border-color:rgba(101,214,170,.18);background:#10201c;color:#b5f0d5}.home:hover{background:#142a23}.developer{color:#879c91}.developer input{border-color:rgba(101,214,170,.2);background:#0c1915;color:#f3f7f5}.developer button{background:#167d5f}.error{color:#fda4af}}</style></head><body><main class="not-found"><p class="code">404</p><h1 class="title">Page not found</h1><a class="home" href="/">Return home</a><details class="developer"><summary>Developer Access</summary><form method="post" action="/api/developer-gate/unlock"><input type="password" name="code" placeholder="Access code" autocomplete="current-password" maxlength="512" required aria-label="Access code"><button type="submit">Continue</button></form>${invalidCode ? '<p class="error">Invalid code</p>' : ''}</details></main></body></html>`,
    {
      status: 404,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store, max-age=0",
        "X-Robots-Tag": "noindex, nofollow",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
      },
    },
  );
}

function getGateSigningSecret() {
  return process.env.CONTROL_ROOM_ACCESS_KEY || process.env.DEVELOPER_GATE_CODE || "";
}

async function hasValidGateCookie(request: NextRequest) {
  const value = request.cookies.get(GATE_COOKIE)?.value;
  const signingSecret = getGateSigningSecret();
  if (!value || !signingSecret) return false;

  const parts = value.split(".");
  if (parts.length !== 4 || parts[0] !== "v1" || !/^\d+$/.test(parts[1]) || !/^[A-Za-z0-9_-]{20,24}$/.test(parts[2]) || !/^[A-Za-z0-9_-]{43}$/.test(parts[3])) return false;
  const expiresAt = Number(parts[1]);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= now || expiresAt > now + GATE_TTL_SECONDS + 60) return false;

  try {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(signingSecret), {name: "HMAC", hash: "SHA-256"}, false, ["verify"]);
    const signature = Uint8Array.from(atob(parts[3].replace(/-/g, "+").replace(/_/g, "/") + "="), (character) => character.charCodeAt(0));
    return await crypto.subtle.verify("HMAC", key, signature, new TextEncoder().encode(parts.slice(0, 3).join(".")));
  } catch {
    return false;
  }
}

const verifiedLegacyRedirects: Record<string, string> = {
  "/precise-skin-analysis-5-essential-steps": "/en/blog/precise-skin-analysis-5-essential-steps",
  "/portfolio/dr-nael-adel-ishnineh": "/en/doctors/dr-nael-adel",
  "/what-is-the-best-dental-clinic-in-ras-al-khaimah-for-2025": "/en/blog/what-is-the-best-dental-clinic-in-ras-al-khaimah-for-2025",
  "/how-to-treat-acne-5-proven-steps": "/en/blog/how-to-treat-acne-5-proven-steps",
  "/tooth-sensitivity-common-causes-when-to-worry-effective-treatment-and-prevention": "/en/blog/tooth-sensitivity-common-causes-when-to-worry-effective-treatment-and-prevention",
  "/gum-disease-treatment": "/en/blog/gum-disease-treatment",
  "/digital-smile-design-5-stages-that-guarantee-accurate-results-before-starting-treatment": "/en/blog/digital-smile-design-5-stages-that-guarantee-accurate-results-before-starting-treatment",
  "/ar/أهمية-تحليل-البشرة-قبل-أي-روتين-جمالي": "/ar/blog/precise-skin-analysis-5-essential-steps",
  "/how-to-manage-oily-skin-and-large-pores": "/en/blog/how-to-manage-oily-skin-and-large-pores",
  "/dermatologist-ras-al-khaimah": "/en/services/dermatology",
  "/ar/services/facial-treatments-ras-al-khaimah": "/ar/services/facials",
  "/ar/dental-clinic": "/ar/services/dental",
  "/ar/dermatologist-ras-al-khaimah": "/ar/services/dermatology",
  "/ar/portfolio/د-سارة-عودة": "/ar/doctors/dr-sara-odeh",
};

function normalizeLegacyPath(pathname: string) {
  let decodedPath = pathname;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    // Keep the original path if it contains malformed percent-encoding.
  }

  return decodedPath.length > 1 ? decodedPath.replace(/\/+$/, "") : "/";
}

function stripLocale(pathname: string) {
  const clean = pathname.replace(/^\/(en|ar)(?=\/|$)/, "");
  return clean || "/";
}

function localize(pathname: string, locale: "en" | "ar") {
  const clean = stripLocale(pathname);
  return `/${locale}${clean === "/" ? "" : clean}`;
}

export async function middleware(request: NextRequest) {
  const originalPath = request.nextUrl.pathname;

  // Sanity Studio is intentionally unavailable through the public application.
  if (
    originalPath === "/studio" || originalPath.startsWith("/studio/") ||
    originalPath === "/en/studio" || originalPath.startsWith("/en/studio/") ||
    originalPath === "/ar/studio" || originalPath.startsWith("/ar/studio/")
  ) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: {"Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store, max-age=0", "X-Robots-Tag": "noindex, nofollow"},
    });
  }

  // Host-based routing for control.smilecare.ae (and control.localhost for local testing).
  const host = (request.headers.get("host") || "").split(":")[0].toLowerCase();
  const isControlHost = host === "control.smilecare.ae" || host === "control.localhost";
  const isStaticAsset =
    originalPath.startsWith("/_next") ||
    originalPath.startsWith("/api") ||
    originalPath === "/favicon.ico" ||
    /\.[a-zA-Z0-9]+$/.test(originalPath);

  if (isControlHost && !isStaticAsset) {
    const alreadyPrefixed = originalPath === "/control-room" || originalPath.startsWith("/control-room/");
    const controlPath = originalPath === "/"
      ? "/control-room"
      : alreadyPrefixed
        ? originalPath
        : `/control-room${originalPath}`;

    if (process.env.DEVELOPER_GATE_CODE && !(await hasValidGateCookie(request))) {
      return notFoundResponse(request.nextUrl.searchParams.get("gate") === "invalid");
    }

    if (!alreadyPrefixed) {
      const target = request.nextUrl.clone();
      target.pathname = controlPath;
      const rewriteResponse = NextResponse.rewrite(target);
      rewriteResponse.headers.set("X-Robots-Tag", "noindex, nofollow");
      return rewriteResponse;
    }

    const nextResponse = NextResponse.next();
    nextResponse.headers.set("X-Robots-Tag", "noindex, nofollow");
    return nextResponse;
  }

  const isControlRoomPath = originalPath === "/control-room" || originalPath.startsWith("/control-room/");
  if (isControlRoomPath && process.env.DEVELOPER_GATE_CODE && !(await hasValidGateCookie(request))) {
    return notFoundResponse(request.nextUrl.searchParams.get("gate") === "invalid");
  }

  const legacyTarget = verifiedLegacyRedirects[normalizeLegacyPath(originalPath)];

  if (legacyTarget) {
    const target = request.nextUrl.clone();
    target.pathname = legacyTarget;
    return NextResponse.redirect(target, 301);
  }

  const locale: "en" | "ar" =
    originalPath === "/ar" || originalPath.startsWith("/ar/") ? "ar" : "en";
  const cleanPath = stripLocale(originalPath);

  if (cleanPath === "/contact-us") {
    const target = request.nextUrl.clone();
    target.pathname = localize("/contact", locale);
    return NextResponse.redirect(target, 308);
  }

  if (cleanPath === "/book-an-appointment") {
    const target = request.nextUrl.clone();
    target.pathname = localize("/contact", locale);
    target.hash = "appointment";
    return NextResponse.redirect(target, 308);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-scmc-locale", locale);
  requestHeaders.set("x-scmc-path", cleanPath);

  let response: NextResponse;

  if (
    originalPath === "/en" ||
    originalPath.startsWith("/en/") ||
    originalPath === "/ar" ||
    originalPath.startsWith("/ar/")
  ) {
    const url = request.nextUrl.clone();
    url.pathname = cleanPath;
    response = NextResponse.rewrite(url, { request: { headers: requestHeaders } });
  } else {
    response = NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (request.nextUrl.hostname.endsWith(".vercel.app")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next|api|assets|media|scmc-luxe|favicon.ico|robots.txt|sitemap.xml|opengraph-image|icon|apple-icon).*)"],
};
