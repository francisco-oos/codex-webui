import { NextRequest, NextResponse } from "next/server";
import { validateLocalApiRequest } from "@/lib/server/local-api-security";
import { validateLocalAccess } from "@/lib/server/local-access";

export function middleware(request: NextRequest): NextResponse {
  const access = validateLocalAccess(
    request.url,
    request.headers.get("host"),
    request.headers.get("authorization"),
    process.env.ALEYON_LOCAL_PASSWORD,
  );
  if (!access.ok) {
    const headers = new Headers({ "Cache-Control": "no-store" });
    if (access.status === 401) {
      headers.set("WWW-Authenticate", 'Basic realm="Aleyon Workspace", charset="UTF-8"');
    }
    return new NextResponse(access.error, { status: access.status, headers });
  }
  if (request.nextUrl.pathname.startsWith("/api/")) {
    const validation = validateLocalApiRequest(request);
    if (!validation.ok) {
      return NextResponse.json(
        { error: validation.error },
        { status: validation.status, headers: { "Cache-Control": "no-store" } },
      );
    }
  }
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
