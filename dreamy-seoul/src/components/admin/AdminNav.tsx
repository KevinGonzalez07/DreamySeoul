"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Boxes, CalendarDays, LayoutDashboard, Package, Settings, Tags } from "lucide-react";

const items = [
  { href: "/admin", label: "Inicio", icon: LayoutDashboard, ready: true },
  { href: "/admin/productos", label: "Productos", icon: Package, ready: false },
  { href: "/admin/inventario", label: "Inventario", icon: Boxes, ready: false },
  { href: "/admin/categorias", label: "Categorías", icon: Tags, ready: true },
  { href: "/admin/eventos", label: "Eventos", icon: CalendarDays, ready: false },
  { href: "/admin/configuracion", label: "Configuración", icon: Settings, ready: false },
];

export default function AdminNav() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <nav
      aria-label="Panel"
      className="flex shrink-0 gap-2 overflow-x-auto pb-1 lg:w-56 lg:flex-col lg:overflow-visible"
    >
      {items.map(({ href, label, icon: Icon, ready }) =>
        ready ? (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-2 whitespace-nowrap rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
              isActive(href) ? "bg-lila-suave text-ciruela" : "text-tinta hover:bg-lila-claro"
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </Link>
        ) : (
          <span
            key={href}
            className="flex cursor-not-allowed items-center gap-2 whitespace-nowrap rounded-2xl px-4 py-2.5 text-sm font-bold text-tinta/40"
          >
            <Icon className="h-4 w-4" /> {label}
            <span className="rounded-full bg-crema-oscuro px-2 py-0.5 text-[10px]">Pronto</span>
          </span>
        ),
      )}
    </nav>
  );
}