import type { BrandId } from "./generator";

export type FreeBin = {
  slug: string;
  name: string;
  bin: string;
  brand: BrandId;
  region: string;
};

export const FREE_BINS: FreeBin[] = [
  { slug: "gemini", name: "Gemini Free Trial", bin: "527912", brand: "mastercard", region: "USA" },
  { slug: "boxd", name: "Boxd Free Trial", bin: "37955003", brand: "amex", region: "" },
  { slug: "novita", name: "Novita Free Trial", bin: "37955003", brand: "amex", region: "" },
  { slug: "visa-444363", name: "Visa 444363", bin: "444363", brand: "visa", region: "" },
];

export function freeBinBySlug(slug: string): FreeBin | undefined {
  return FREE_BINS.find((entry) => entry.slug === slug);
}
