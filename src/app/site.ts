import { person } from "@/data/identity";
const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
function getUrl(url?: string) {
  if (!url || !URL.canParse(url)) return;
  const { origin, protocol } = new URL(url);
  if (
    origin === new URL(person.qa).origin ||
    !["https:", "http:"].includes(protocol)
  )
    return;
  return origin;
}
export const siteUrl = getUrl(configured);
