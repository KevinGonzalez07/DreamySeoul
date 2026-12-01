import { formatMXN } from "@/lib/utils/format";
import { getFinalPrice } from "@/lib/utils/pricing";

type Props = { price: number; discount: number };

export default function PriceTag({ price, discount }: Props) {
  const finalPrice = getFinalPrice(price, discount);

  // Sin descuento activo: solo el precio normal
  if (discount <= 0) {
    return (
      <p className="font-display text-xl font-semibold text-ciruela">
        {formatMXN(price)} <span className="font-sans text-xs font-bold">MXN</span>
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <p className="font-display text-xl font-semibold text-ciruela">
        {formatMXN(finalPrice)} <span className="font-sans text-xs font-bold">MXN</span>
      </p>
      <span className="text-sm text-ciruela/60 line-through">{formatMXN(price)}</span>
      <span className="rounded-full bg-rosa px-2 py-0.5 text-xs font-bold text-tinta">
        -{discount}%
      </span>
    </div>
  );
}