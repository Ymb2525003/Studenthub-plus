import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

const studentOnlyPaths = ["/semesters", "/ai", "/journal", "/coping", "/support", "/reminders", "/feedback", "/tasks"];
const lecturerOnlyPaths = ["/students"];

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request });

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  const pathname = request.nextUrl.pathname;
  const role = token.role as string;

  // Block lecturers/counselors from student-only pages
  if ((role === "lecturer" || role === "counselor") && studentOnlyPaths.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Block students from lecturer-only pages
  if (role === "student" && lecturerOnlyPaths.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Admin page
  if (pathname.startsWith("/admin") && role !== "admin") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/semesters/:path*",
    "/subjects/:path*",
    "/materials/:path*",
    "/reminders/:path*",
    "/journal/:path*",
    "/coping/:path*",
    "/support/:path*",
    "/ai/:path*",
    "/invitations/:path*",
    "/admin/:path*",
    "/students/:path*",
    "/profile/:path*",
    "/feedback/:path*",
    "/tasks/:path*"
  ]
};
