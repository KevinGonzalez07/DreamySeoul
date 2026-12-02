import { Suspense } from "react";
import AdminShell from "@/components/admin/AdminShell";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-crema text-ciruela">
          Cargando panel…
        </div>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}