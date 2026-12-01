import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import { jwtVerify } from "jose"

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  const url = request.nextUrl.clone();
  const pathname = url.pathname;
  const signupToken = url.searchParams.get('signupToken') ?? '';
  const secret = new TextEncoder().encode(process.env.SIGNUP_SECRET ?? '');

  if (token && (pathname === '/' || pathname === '/sign-in' || pathname === '/sign-up' || pathname.startsWith('/verify'))) {
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  if (!token && pathname.startsWith('/dashboard')) {
    url.pathname = '/sign-in';
    return NextResponse.redirect(url);
  }

  if (!token && pathname.startsWith('/verify')) {
    try {
      await jwtVerify(signupToken, secret);
      return NextResponse.next();
    } catch (error) {
      url.pathname = '/sign-in';
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/',
    '/sign-in',
    '/sign-up',
    '/dashboard/:path*',
    '/verify/:path*'
  ]
}