import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createHandler, type Envelope } from "../src/delivery";
import { draft, validate } from "../src/contact";
import { person, phoneLink, whatsapp } from "../src/data/identity";
import { metrics, tools, skills } from "../src/data/content";
import { categories, certificates, projects } from "../src/data/catalog";
import { media, creatives, clips } from "../src/data/media";

const fields = {
  name: "Alex",
  email: "alex@example.org",
  message: "Video & design?\nA+B",
  website: "",
};
function req(input: unknown = fields) {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}
test("Approved identity and metrics", () => {
  assert.equal(person.name, "Chithran Jayathunga");
  assert.equal(person.email, "chithrajayathunga@gmail.com");
  assert.equal(phoneLink, "tel:+94703988927");
  assert.equal(whatsapp, "https://wa.me/94703988927");
  assert.deepEqual(
    metrics.map((m) => m[1]),
    ["04", "130", "$18.93", "21,227", "15,603", "$0.15"],
  );
  assert.equal(tools.length, 10);
  assert.equal(skills.length, 5);
  assert.equal(certificates.length, 6);
});
test("All twelve Drive projects and exact legacy thumbnail IDs", () => {
  assert.equal(new Set(projects.map((p) => p.id)).size, 12);
  assert.deepEqual(
    Object.keys(categories).map(
      (cat) => projects.filter((p) => p.category === cat).length,
    ),
    [1, 3, 3, 5],
  );
  assert.equal(projects[0].title, "Digital Platform Division Video");
  assert.deepEqual(
    projects.map((p) =>
      p.id === "04" ? p.original : p.original.slice(-10, -4),
    ),
    [
      "190132",
      "190253",
      "190651",
      "WhatsApp Image 2026-06-23 at 14.05.21.jpeg",
      "191314",
      "190725",
      "190815",
      "190021",
      "190048",
      "190156",
      "190215",
      "190843",
    ],
  );
  for (const { id } of projects)
    assert.ok(media.technical[id]?.src.includes("slt-" + id + "-"));
  for (const { id, link } of certificates)
    if (!link) assert.ok(media.certificates[id]?.src.includes(id));
});
test("Original archive counts, distinct asset paths and physical files", () => {
  assert.equal(creatives.length, 14);
  assert.equal(clips.length, 3);
  assert.equal(new Set(creatives.map((p) => p.src)).size, 14);
  assert.equal(Object.keys(media.certificates).length, 5);
  for (const file of JSON.stringify(media).match(/\/media\/[^"]+/g)!)
    assert.ok(existsSync("public" + file), file);
});
test("Email drafts encode user text and fall back when unconfigured", async () => {
  const encoded = new URL(draft(fields));
  assert.equal(encoded.protocol, "mailto:");
  assert.equal(encoded.pathname, person.email);
  assert.equal(
    encoded.searchParams.get("body"),
    fields.message + "\n\nAlex\nalex@example.org",
  );
  assert.equal((await createHandler("")(req())).status, 503);
});
test("Validation and honeypot reject malformed submissions before sending", async () => {
  const handler = createHandler("sender@example.com", async () =>
    assert.fail(),
  );
  for (const invalid of [
    { name: " " },
    { email: "test@foo" },
    { email: "x@example.com\r\nBcc: y@example.com" },
    { message: "x".repeat(4001) },
    { website: "spam" },
  ]) {
    const entry = { ...fields, ...invalid };
    assert.equal(validate(entry), null);
    assert.equal((await handler(req(entry))).status, 400);
  }
  assert.equal((await handler(req())).status, 429);
});
test("Provider acceptance, fixed recipient, reply-to and retry safety", async () => {
  const keys: string[] = [];
  const send = async (payload: Envelope, key: string) => {
    assert.equal(payload.to, person.email);
    assert.equal(payload.replyTo, fields.email);
    assert.equal(payload.from, "sender@example.com");
    keys.push(key);
    return keys.length > 1;
  };
  const handler = createHandler("sender@example.com", send);
  assert.equal((await handler(req())).status, 502);
  assert.equal(
    (await handler(req({ ...fields, to: "other@example.com" }))).status,
    200,
  );
  assert.equal(keys[0], keys[1]);
  assert.equal(
    (
      await createHandler("sender@example.com", async () => {
        throw Error("offline");
      })(req())
    ).status,
    502,
  );
});
test("Double submissions are suppressed while provider is in flight", async () => {
  let release!: () => void;
  const started = Promise.withResolvers<void>();
  const handler = createHandler(
    "sender@example.com",
    () =>
      new Promise<boolean>((ok) => {
        release = () => ok(true);
        started.resolve();
      }),
  );
  const first = handler(req());
  await started.promise;
  assert.equal((await handler(req())).status, 409);
  release();
  assert.equal((await first).status, 200);
});
