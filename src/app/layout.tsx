import type { Metadata } from "next";
import { person } from "@/data/identity";
import { siteUrl } from "./site";
import "./globals.css";
const title = person.name + " | Digital Marketing Portfolio";
const description =
  person.title + " in " + person.location + ". " + person.intro;
export const metadata: Metadata = {
  title,
  description,
  metadataBase: new URL(siteUrl ?? "http://localhost:3000"),
  alternates: siteUrl ? { canonical: siteUrl } : undefined,
  openGraph: {
    title,
    description,
    type: "website",
    url: siteUrl,
    images: [
      {
        url: siteUrl ? siteUrl + "/share.jpg" : "/share.jpg",
        width: 1200,
        height: 630,
        alt: title,
      },
    ],
  },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: !!siteUrl, follow: true },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
