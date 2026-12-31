import { createHash } from "node:crypto";
import { person } from "./data/identity";
import { validate } from "./contact";
export type Envelope = {
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
};
export type Provider = (payload: Envelope, key: string) => Promise<boolean>;
export function createHandler(from: string, send?: Provider) {
  const buckets = new Map<string, number[]>(),
    pending = new Set<string>();
  const respond = (status: number) =>
    Response.json(
      { sent: status === 200 },
      { status, headers: { "Cache-Control": "no-store" } },
    );
  return async function handler(req: Request) {
    if (!send || !from) return respond(503);
    if (
      req.headers.get("sec-fetch-site") === "cross-site" ||
      !req.headers.get("content-type")?.startsWith("application/json")
    )
      return respond(403);
    const ip = process.env.VERCEL
      ? req.headers.get("x-vercel-forwarded-for")?.split(",")[0] || "unknown"
      : "local";
    const now = Date.now(),
      recent = (buckets.get(ip) || []).filter((t) => now - t < 60000);
    if (recent.length >= 5) return respond(429);
    if (buckets.size >= 4096) buckets.delete(buckets.keys().next().value!);
    buckets.set(ip, [...recent, now]);
    if (Number(req.headers.get("content-length")) > 24000) return respond(413);
    let data;
    try {
      const reader = req.body?.getReader();
      if (!reader) return respond(400);
      const chunks: Uint8Array[] = [];
      let size = 0;
      for (;;) {
        const part = await reader.read();
        if (part.done) break;
        size += part.value.length;
        if (size > 24000) {
          await reader.cancel();
          return respond(413);
        }
        chunks.push(part.value);
      }
      data = validate(JSON.parse(Buffer.concat(chunks).toString("utf8")));
    } catch {
      return respond(400);
    }
    if (!data) return respond(400);
    const key = createHash("sha256").update(JSON.stringify(data)).digest("hex");
    if (pending.has(key)) return respond(409);
    pending.add(key);
    try {
      const accepted = await send(
        {
          from,
          to: person.email,
          replyTo: data.email,
          subject: "Portfolio enquiry from " + data.name,
          text: data.message + "\n\n" + data.name + "\n" + data.email,
        },
        key,
      );
      return respond(accepted ? 200 : 502);
    } catch {
      return respond(502);
    } finally {
      pending.delete(key);
    }
  };
}
