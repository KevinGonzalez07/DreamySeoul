import type { Availability } from "@/types";
import { availabilityLabel } from "@/lib/utils/pricing";

const styles: Record<Availability, string> = {
  available: "bg-cielo-suave text-ciruela",
  made_to_order: "bg-lila-suave text-ciruela",
  sold_out: "bg-crema-oscuro text-ciruela/70",
};

export default function AvailabilityBadge({ availability }: { availability: Availability }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-bold shadow-sm ${styles[availability]}`}
    >
      {availabilityLabel[availability]}
    </span>
  );
}