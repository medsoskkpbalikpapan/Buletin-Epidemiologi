import { BulletinThemeId } from "../types/bulletin";

export interface BulletinThemeConfig {
  id: BulletinThemeId;
  name: string;
  badge: string;
  description: string;
  swatches: [string, string, string];
}

export const BULLETIN_THEMES: BulletinThemeConfig[] = [
  {
    id: "pesisir-mahakam",
    name: "Pesisir Mahakam",
    badge: "Klasik Kemenkes",
    description:
      "Toska Kemenkes, biru laut Balikpapan & hijau zamrud Kalimantan dengan pita tenun Ulap Doyo klasik.",
    swatches: ["#008080", "#0B2D48", "#065F46"],
  },
  {
    id: "borneo-emas",
    name: "Borneo Emas",
    badge: "Editorial Eksekutif",
    description:
      "Nuansa hangat keemasan Kutai & rimba tropis Borneo dengan tajuk sampul penuh dan bingkai krem elegan.",
    swatches: ["#143D32", "#D97706", "#9A3412"],
  },
  {
    id: "nusantara-modern",
    name: "Nusantara Modern",
    badge: "Geometris IKN",
    description:
      "Komposisi arsitektural biru safir & cyan modern dengan ornamen geometris simetris khas Ibu Kota Nusantara.",
    swatches: ["#0F294A", "#1E40AF", "#0D9488"],
  },
];

export function resolveTheme(theme?: BulletinThemeId): BulletinThemeId {
  if (
    theme === "pesisir-mahakam" ||
    theme === "borneo-emas" ||
    theme === "nusantara-modern"
  ) {
    return theme;
  }
  return "pesisir-mahakam";
}
