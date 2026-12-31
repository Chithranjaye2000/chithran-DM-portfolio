import { siteUrl } from "./site";
import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  return siteUrl ? [{ url: siteUrl + "/" }] : [];
}
