import Image from "next/image";

const colores = [
  { nombre: "Lila", clase: "bg-lila" },
  { nombre: "Rosa", clase: "bg-rosa" },
  { nombre: "Cielo", clase: "bg-cielo" },
  { nombre: "Crema", clase: "bg-crema-oscuro" },
  { nombre: "Ciruela", clase: "bg-ciruela" },
  { nombre: "Dorado", clase: "bg-dorado" },
];

export default function Home() {
  return (
    <main className="bg-dreamy flex min-h-screen flex-col items-center gap-8 px-6 py-16 text-center">
      <Image
        src="/brand/logo-512.png"
        alt="Logo de Dreamy Seoul"
        width={160}
        height={160}
        priority
      />

      <h1 className="font-display text-5xl font-semibold text-ciruela">
        Dreamy Seoul
      </h1>
      <p className="font-hangul text-2xl text-dorado">드리미 서울</p>
      <p className="max-w-md text-tinta">
        K-SKINCARE • FASHION • SNACKS • LIFE
      </p>

      <div className="flex flex-wrap justify-center gap-3">
        <button className="rounded-full bg-rosa px-6 py-3 font-bold text-tinta shadow-sm transition hover:brightness-95">
          Explorar productos
        </button>
        <button className="rounded-full bg-lila-suave px-6 py-3 font-bold text-ciruela transition hover:brightness-95">
          Ver eventos
        </button>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {colores.map((c) => (
          <div key={c.nombre} className="flex flex-col items-center gap-1">
            <div className={`h-14 w-14 rounded-2xl ${c.clase}`} />
            <span className="text-xs text-ciruela">{c.nombre}</span>
          </div>
        ))}
      </div>
    </main>
  );
}