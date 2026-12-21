import Link from "next/link";
import { site } from "@/config/site";
import { logout } from "./actions";

const links = [
  { href: "/admin", label: "Bookings" },
  { href: "/admin/settings", label: "Days and limits" },
  { href: "/admin/gallery", label: "Gallery" },
] as const;

export function AdminNav({ current }: { current: (typeof links)[number]["href"] }) {
  return (
    <header className="border-b border-paper/10">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4 sm:px-8">
        <p className="font-medium">{site.name} <span className="text-mist">admin</span></p>
        <nav aria-label="Admin" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={l.href === current ? "page" : undefined}
              className={l.href === current ? "text-paper underline decoration-green underline-offset-8" : "text-mist hover:text-paper"}>
              {l.label}
            </Link>
          ))}
        </nav>
        <form action={logout} className="ml-auto">
          <button className="text-sm text-mist hover:text-paper">Sign out</button>
        </form>
      </div>
    </header>
  );
}

export function AdminMain({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
      <h1 className="text-3xl font-normal">{title}</h1>
      <div className="mt-8">{children}</div>
    </main>
  );
}
