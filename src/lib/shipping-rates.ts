import { cacheLife } from "next/cache";
import { listShippingZones, type ShippingZone } from "@/app/actions/shipping";
import { DEFAULT_EGYPT_ZONES } from "@/lib/checkout";

export async function getShippingRates(): Promise<ShippingZone[]> {
  "use cache";
  cacheLife("minutes");
  const zones = await listShippingZones().catch(() => DEFAULT_EGYPT_ZONES);
  return zones.filter((z, i) => zones.findIndex((zone) => zone.name === z.name) === i);
}
