"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import {
  AUTH_CHANGE_EVENT,
  UserSession,
  loadUserSession,
} from "@/lib/auth";

interface AuthGuardProps {
  children: React.ReactNode;
}

/**
 * Protects app pages on the client by requiring an active UserSession
 * (created via /login sign-in or Continue as Guest). Unauthenticated visitors
 * are redirected immediately to /login before protected content renders.
 */
export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [checked, setChecked] = useState(false);
  const [session, setSession] = useState<UserSession | null>(null);

  useEffect(() => {
    const verify = () => {
      const current = loadUserSession();
      setSession(current);
      setChecked(true);
      if (!current) {
        const nextUrl =
          pathname && pathname !== "/login"
            ? `/login?next=${encodeURIComponent(pathname)}`
            : "/login";
        router.replace(nextUrl);
      }
    };

    verify();
    window.addEventListener(AUTH_CHANGE_EVENT, verify);
    window.addEventListener("storage", verify);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, verify);
      window.removeEventListener("storage", verify);
    };
  }, [pathname, router]);

  if (!checked || !session) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
        <Loader2
          className="h-7 w-7 animate-spin text-indigo-600"
          aria-hidden="true"
        />
        <p className="text-sm font-semibold text-slate-700">
          Redirecting to sign in...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
