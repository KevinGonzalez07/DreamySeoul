import Image from "next/image";
import { connection } from "next/server";
import AdminNav from "@/components/admin/AdminNav";
import { logoutAction } from "@/lib/actions/auth";
import { requireAdmin } from "@/lib/auth";

export default async function AdminShell({ children }: { children: React.ReactNode }) {
  // Todo el panel depende de la sesión: se calcula solo en cada petición real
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

      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        <AdminNav />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}