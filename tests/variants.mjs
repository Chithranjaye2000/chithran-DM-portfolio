import { build } from "esbuild";
import { chromium } from "playwright";
import assert from "node:assert/strict";

// An in-memory component fixture. It cannot contact a real provider.
const bundle = await build({
  stdin: {
    contents: `
 import {createRoot} from 'react-dom/client'
 import {ContactForm} from './src/components/Contact'
 import {Courses} from './src/components/More'
 import Work from './src/components/Work'
 import {Lab,Technical} from './src/components/Videos'
 createRoot(document.querySelector('main')).render(<><ContactForm configured/><Work/><Lab/><Technical/><Courses/></>)
 `,
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  jsx: "automatic",
  bundle: true,
  write: false,
  loader: { ".css": "empty" },
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [
    {
      name: "missing-media",
      setup(api) {
        api.onLoad({ filter: /media\.json$/ }, () => ({
          contents: JSON.stringify({
            art: {},
            clips: {},
            technical: {},
            certificates: {},
          }),
          loader: "json",
        }));
      },
    },
  ],
});
const browser = await chromium.launch();
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(5000);
  let n = 0;
  await p.route("**/*", async (route) => {
    if (route.request().url() === "http://localhost/")
      return route.fulfill({
        contentType: "text/html",
        body: "<html><body><main></main></body></html>",
      });
    if (route.request().url() === "http://localhost/api/contact") {
      n++;
      await new Promise((r) => setTimeout(r, 250));
      return route.fulfill({
        json: { sent: n === 2 },
        status: n === 2 ? 200 : 502,
      });
    }
    return route.abort();
  });
  await p.goto("http://localhost/");
  await p.addScriptTag({ content: bundle.outputFiles[0].text });
  await p.waitForSelector(".project");
  assert.equal(await p.locator(".project").count(), 12);
  assert.equal(await p.locator(".courses>*").count(), 6);
  assert.equal(
    await p.locator("img,video,.gallery,.courses button").count(),
    0,
  );
  const submit = p.getByText("Send Message");
  await p.fill("input[name=name]", "Test");
  await p.fill("input[name=email]", "qa@example.com");
  await p.fill("textarea", "Test message");
  await submit.click();
  assert.ok(await p.locator("button[type=submit]").isDisabled());
  await p.getByText(/Message not sent/).waitFor();
  assert.equal(await p.inputValue("textarea"), "Test message");
  await p.getByText("Open email app").waitFor();
  await submit.click();
  await p.getByText(/Your message was sent/).waitFor();
  assert.equal(await p.inputValue("textarea"), "");
  assert.equal(n, 2);
  console.log(
    "PASS empty galleries, missing thumbnails and certificates, mock loading, rejection, draft preservation, retry and success",
  );
} finally {
  await browser.close();
}
