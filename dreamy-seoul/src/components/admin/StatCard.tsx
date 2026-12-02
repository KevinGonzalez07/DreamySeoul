type Props = { label: string; value: number; tone?: "lila" | "rosa" | "cielo" | "crema" };

const tones = {
  lila: "bg-lila-suave",
  rosa: "bg-rosa-suave",
  cielo: "bg-cielo-suave",
  crema: "bg-crema-oscuro",
};

export default function StatCard({ label, value, tone = "lila" }: Props) {
  return (
    <div className={`rounded-3xl p-5 ${tones[tone]}`}>
      <p className="font-display text-4xl font-semibold text-ciruela">{value}</p>
      <p className="mt-1 text-sm font-bold text-tinta/80">{label}</p>
    </div>
  );
}