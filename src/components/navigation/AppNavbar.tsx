"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { colors } from "@/lib/styleConfig";

const authLinks = [
  { href: "/contests", label: "Contests" },
  { href: "/organiser", label: "Organiser" },
];

const publicLinks = [
  { href: "/login", label: "Login" },
  { href: "/register", label: "Register" },
];

export function AppNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { session, logout } = useAuth();

  const isAuthed = Boolean(session);
  const links = isAuthed ? authLinks : publicLinks;

  function isLinkActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className={`sticky top-0 z-40 border-b ${colors.nav.border} ${colors.nav.background} backdrop-blur-xl`}>
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-4 lg:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${colors.button.primary.background} text-sm font-semibold ${colors.button.primary.text} transition ${colors.button.primary.hover}`}>
            TT
          </span>
          <div>
            <p className={`text-sm font-semibold tracking-tight ${colors.nav.text}`}>Orienteering Navigator</p>
            <p className={`text-xs ${colors.nav.textSecondary}`}>Navigation workspace</p>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
          {links.map((link) => {
            const isActive = isLinkActive(link.href);
            const linkClass = isActive
              ? `rounded-full border ${colors.button.primary.border} ${colors.button.primary.background} px-4 py-2 text-sm font-medium ${colors.button.primary.text} shadow-lg shadow-slate-950/10 transition`
              : `rounded-full border ${colors.button.secondary.border} ${colors.button.secondary.background} px-4 py-2 text-sm font-medium ${colors.button.secondary.text} transition ${colors.button.secondary.hover}`;

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={linkClass}
              >
                {link.label}
              </Link>
            );
          })}

          {isAuthed ? (
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.replace("/login");
              }}
              className={`rounded-full border ${colors.button.primary.border} ${colors.button.primary.background} px-4 py-2 text-sm font-medium ${colors.button.primary.text} transition ${colors.button.primary.hover}`}
            >
              Log out
            </button>
          ) : null}
        </nav>
      </div>
    </header>
  );
}