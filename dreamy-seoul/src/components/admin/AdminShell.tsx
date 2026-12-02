import Image from "next/image";
import { connection } from "next/server";
import { logoutAction } from "@/lib/actions/auth";
import { requireAdmin } from "@/lib/auth";

export default async function AdminShell({ children }: { children: React.ReactNode }) {
  await connection();
  const user = await requireAdmin();

  return (
    <div className="min-h-screen bg-crema">
      <header className="border-b border-lila-suave bg-white/70">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Image src="/brand/icon-192.png" alt="" width={40} height={40} />
            <span className="font-display text-lg font-semibold text-ciruela">
              Panel Dreamy Seoul
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-tinta/70 sm:inline">{user.email}</span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-full bg-lila-suave px-4 py-2 text-sm font-bold text-ciruela transition hover:brightness-95"
              >
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}