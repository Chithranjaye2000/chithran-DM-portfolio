import { chromium, firefox, webkit } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const base = process.env.PREVIEW_URL || "http://127.0.0.1:3000/";
if (!["127.0.0.1", "localhost"].includes(new URL(base).hostname))
  throw Error("Local server required");
const sizes = [
  [1440, 900],
  [1920, 1080],
  [1366, 768],
  [1024, 768],
  [768, 1024],
  [430, 932],
  [390, 844],
  [375, 812],
  [320, 700],
];
const folder = "screenshots";
fs.mkdirSync(folder, { recursive: true });
fs.mkdirSync("test-results", { recursive: true });
const failures = [];
async function run(name, engine) {
  const log = (...args) => console.log(name, ...args);
  const browser = await engine.launch(
    name === "chromium" ? { args: ["--enable-unsafe-swiftshader"] } : undefined,
  );
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const loc = (s) => page.locator(s);
    const pause = (ms) => page.waitForTimeout(ms);
    const errors = [],
      videos = [];
    page.setDefaultTimeout(6000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 220));
      if (m.type() === "warning") log("warning:", m.text().slice(0, 180));
    });
    page.on("request", (r) => {
      if (r.url().endsWith(".mp4")) videos.push(r.url());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url() + " " + r.status());
    });
    await page.addInitScript(() =>
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async (v) => {
            window.copied = v;
          },
        },
      }),
    );
    async function check(label, work) {
      try {
        await work();
        log("PASS", label);
      } catch (e) {
        log("FAIL", label, e.message.slice(0, 520));
        failures.push(name + " " + label);
        await page.screenshot({
          path: "test-results/" + name + "-" + label + ".png",
        });
        await page.keyboard.press("Escape");
      }
    }
    await page.goto(base, { waitUntil: "load", timeout: 30000 });
    await page.waitForSelector(".swiper-initialized");
    await page.evaluate(() => document.fonts.ready);
    await check("widths", async () => {
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await pause(230);
        const checks = await page.evaluate(() => ({
          fits: document.documentElement.scrollWidth <= innerWidth,
          over: [
            ...document.querySelectorAll(
              "h1,h2,.hero-social,.filters,.intro,.email-line,.accordion,.role,.hero-text .cta-row,.talk,.nav,.eyebrow",
            ),
          ]
            .filter(
              (el) =>
                el.getBoundingClientRect().right > innerWidth + 1 ||
                el.scrollWidth > el.clientWidth + 5,
            )
            .map((el) => el.className),
          hidden:
            document.querySelector("nav").getBoundingClientRect().height === 0,
          touch:
            document.querySelector(".cta-row").getBoundingClientRect().bottom <
            document.querySelector(".portrait img").getBoundingClientRect().top,
        }));
        assert.ok(checks.fits, width + " overflow");
        assert.deepEqual(checks.over, [], width + " clipped " + checks.over);
        assert.equal(checks.hidden, width <= 960);
        if (width < 750) assert.ok(checks.touch);
        if (name === "chromium") {
          if (width === 390)
            await page.setViewportSize({
              width,
              height: Math.ceil(
                await loc("#home").evaluate((e) => e.offsetHeight),
              ),
            });
          await page.screenshot({ path: folder + "/" + width + ".png" });
        }
      }
    });
    await check("navigation", async () => {
      assert.equal(await loc("h1").count(), 1);
      assert.equal(
        await loc("h1").getAttribute("aria-label"),
        "Chithran Jayathunga",
      );
      assert.equal(await loc("[download]").count(), 0);
      assert.equal(await loc("video[src]").count(), 0);
      assert.equal(videos.length, 0);
      assert.equal(await loc(".motion-toggle").isVisible(), false);
      assert.equal(await loc(".marquee ul:visible li").count(), 10);
      assert.deepEqual(
        await loc("nav a").evaluateAll((a) => a.map((el) => el.hash)),
        [
          "#home",
          "#about",
          "#experience",
          "#case-studies",
          "#work",
          "#ai-lab",
          "#videos",
          "#skills",
        ],
      );
      await loc(".menu").click();
      await loc("nav").waitFor({ state: "visible" });
      await page.keyboard.press("Escape");
      await loc("nav").waitFor({ state: "hidden" });
      await loc(".menu").click();
      await loc('nav [href="#videos"]').click();
      await pause(300);
      assert.ok(page.url().endsWith("#videos"));
      assert.ok((await loc("#videos").boundingBox()).y >= 70);
      assert.equal(await loc("nav").isVisible(), false);
      await page.reload({ waitUntil: "load" });
      await pause(480);
      assert.ok(Math.abs((await loc("#videos").boundingBox()).y - 85) < 48);
    });
    await page.setViewportSize({ width: 1440, height: 900 });
    await check("case study", async () => {
      await loc('nav [href="#case-studies"]').click();
      await loc('nav [href="#case-studies"][aria-current]').waitFor();
      const trigger = loc(".case-copy button");
      await trigger.click();
      await loc(".portfolio-dialog[open]").waitFor();
      assert.equal(await loc(".chapter").count(), 10);
      assert.deepEqual(await loc(".case-results dd").allTextContents(), [
        "04",
        "130",
        "$18.93",
        "21,227",
        "15,603",
        "$0.15",
      ]);
      await loc(".case-gallery button").first().click();
      await loc(".viewer[open]").waitFor();
      await page.keyboard.press("Escape");
      await loc(".viewer").waitFor({ state: "detached" });
      await loc(".portfolio-dialog[open][data-closing=false]").waitFor();
      await loc(".case-gallery button:focus").waitFor();
      await page.keyboard.press("Escape");
      await loc(".portfolio-dialog").waitFor({ state: "detached" });
      assert.ok(await trigger.evaluate((t) => t === document.activeElement));
      for (const [i, hash] of ["#work", "#contact"].entries()) {
        await trigger.click();
        await loc(".case-body .cta").nth(i).click();
        await page.waitForURL("**/" + hash);
      }
    });
    await check("projects", async () => {
      const links = await loc(".project a").evaluateAll((a) =>
        a.map((el) => [
          el.target,
          el.rel,
          el.href,
          el.innerText.includes("Open in Google Drive"),
        ]),
      );
      assert.equal(links.length, 12);
      assert.ok(
        links.every(
          (l) =>
            l[0] === "_blank" &&
            l[1] === "noopener noreferrer" &&
            /^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view$/.test(
              l[2],
            ) &&
            l[3],
        ),
      );
      assert.equal(new Set(links.map((l) => l[2])).size, 12);
      assert.equal(await loc("iframe").count(), 0);
      // Isolate UI behavior from Drive availability in the regression suite.
      await page.route("https://drive.google.com/file/**", (r) =>
        r.fulfill({ contentType: "text/html", body: "Preview fixture" }),
      );
      assert.equal(await loc(".project.featured").count(), 1);
      const preview = loc(".drive-stage iframe");
      const verify = async (index) => {
        const url = links[index][2];
        await loc(
          'iframe[src="' + url.replace("/view", "/preview") + '"]',
        ).waitFor();
        assert.equal(await loc(".dialog-bar a").getAttribute("href"), url);
        assert.equal(await preview.count(), 1);
      };
      await loc(".cover").first().click();
      for (let i = 0; i < 12; i++) {
        if (i) await loc('[aria-label="Next video"]').click();
        await verify(i);
      }
      await loc('[aria-label="Previous video"]').click();
      await verify(10);
      await loc('[aria-label="Close dialog"]').click();
      await preview.waitFor({ state: "detached" });
      await loc(".portfolio-dialog").waitFor({ state: "detached" });
      assert.ok(
        await loc(".cover")
          .first()
          .evaluate((t) => t === document.activeElement),
      );
      for (const [i, count] of [
        [1, 1],
        [2, 3],
        [3, 3],
        [4, 5],
        [0, 12],
      ]) {
        await loc("#videos .filters button").nth(i).click();
        await pause(100);
        assert.equal(await loc(".project").count(), count);
        if (i === 2) {
          await loc(".project-actions button").last().click();
          await verify(4);
          await loc(".dialog-bar button").focus();
          await page.keyboard.press("ArrowRight");
          await verify(2);
          await page.keyboard.press("ArrowLeft");
          await verify(4);
          await page.keyboard.press("Escape");
          await preview.waitFor({ state: "detached" });
        }
        assert.equal(
          await loc(".meta span:last-child").textContent(),
          count + " video" + (count === 1 ? "" : "s"),
        );
      }
      assert.equal(await loc('a[href^="https://wa.me"]').count(), 1);
      assert.equal(
        await loc(".courses a").getAttribute("href"),
        "https://lnkd.in/gb4tw5vX",
      );
    });
    await check("gallery", async () => {
      await loc('nav [href="#work"]').click();
      await pause(300);
      assert.equal(await loc(".thumbs button").count(), 14);
      assert.equal(await loc("#work .filters button").count(), 4);
      await loc("#work .filters button").nth(2).click();
      await pause(250);
      assert.equal(await loc(".thumbs button").count(), 5);
      await loc("#work .filters button").first().click();
      await pause(250);
      await loc('.gallery-bar [aria-label="Next creative"]').click();
      await pause(220);
      assert.equal(
        await loc(".thumbs button").nth(1).getAttribute("aria-pressed"),
        "true",
      );
      await loc('.gallery-bar [aria-label="Next creative"]').focus();
      await page.keyboard.press("ArrowRight");
      await loc(
        '.swiper-slide-active [aria-label="Enlarge Provence Lavender"]',
      ).waitFor();
      await loc(".swiper-slide-active .art").focus();
      await page.keyboard.press("Enter");
      await loc("dialog[open]").waitFor();
      assert.equal(
        await loc("dialog .bar strong").textContent(),
        "Provence Lavender",
      );
      await loc('dialog [aria-label="Zoom in"]').click();
      assert.equal(await loc(".reset").textContent(), "150%");
      await loc(".reset").click();
      await page.keyboard.press("ArrowLeft");
      await pause(200);
      assert.equal(
        await loc("dialog .bar strong").textContent(),
        "Skin Doctor Vitamin C",
      );
      await page.keyboard.press("Escape");
      assert.equal(await loc("dialog[open]").count(), 0);
      await loc(".thumbs button").nth(4).click();
      await loc(
        '.swiper-slide-active [aria-label="Enlarge Fragrance Collection"]',
      ).waitFor();
      assert.equal(
        await loc(".swiper-slide-active img").getAttribute("src"),
        await loc('.art[aria-label^="Enlarge"] img').getAttribute("src"),
      );
      if (name === "chromium") {
        await loc(".showcase").evaluate((el) =>
          el.scrollIntoView({ block: "center" }),
        );
        await pause(400);
        await page.screenshot({ path: folder + "/gallery.png" });
        const r = await loc(".swiper-slide-active").boundingBox();
        await page.mouse.move(r.x + r.width * 0.7, r.y + r.height / 2);
        await page.mouse.down();
        await page.mouse.move(r.x - 50, r.y + r.height / 2, { steps: 15 });
        await page.mouse.up();
        await pause(350);
        assert.equal(
          await loc(".thumbs button").nth(5).getAttribute("aria-pressed"),
          "true",
        );
      }
    });
    await check("education", async () => {
      assert.equal(await loc(".accordions details[open]").count(), 1);
      await loc(".accordions summary").nth(1).focus();
      await page.keyboard.press("Enter");
      assert.ok(
        (await loc(".accordions details").nth(1).getAttribute("open")) !== null,
      );
      for (let i = 0; i < 5; i++) {
        const trigger = loc(".courses button").nth(i);
        await trigger.focus();
        await page.keyboard.press("Enter");
        await loc("dialog[open]").waitFor();
        await loc("dialog img").evaluate((el) => el.decode());
        assert.ok(
          (await loc("dialog img").getAttribute("alt")).startsWith(
            await trigger.locator("strong").textContent(),
          ),
        );
        await loc('[aria-label="Zoom in"]').click();
        await page.keyboard.press("Escape");
        assert.ok(await trigger.evaluate((t) => t === document.activeElement));
      }
    });
    await check("fallback", async () => {
      await loc("input[name=name]").fill("A & B");
      await loc("input[name=email]").fill("a@example.com");
      await loc("textarea").fill("5% + #design");
      const mailto = new URL(await loc(".fallback a").getAttribute("href"));
      assert.equal(
        mailto.searchParams.get("body"),
        "5% + #design\n\nA & B\na@example.com",
      );
      await loc(".copy").click();
      assert.equal(
        await page.evaluate(() => window.copied),
        "chithrajayathunga@gmail.com",
      );
      assert.equal(await loc(".feedback").textContent(), "Email copied");
    });
    await check("playback", async () => {
      const capable = await loc("video")
        .first()
        .evaluate((v) =>
          v.canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"'),
        );
      log("H.264/AAC", capable || "unavailable");
      if (!capable) return;
      await loc(".reels").evaluate((el) =>
        el.scrollIntoView({ block: "center" }),
      );
      for (let i = 0; i < 3; i++) {
        await loc(".film").nth(i).locator("button").click();
        await page.waitForFunction(
          (i) => {
            const v = document.querySelectorAll("video")[i];
            return v.controls && !v.paused && v.currentTime > 0;
          },
          i,
          { timeout: 5000 },
        );
        assert.equal(
          await loc("video").evaluateAll(
            (els) => els.filter((el) => !el.paused).length,
          ),
          1,
        );
      }
      await loc(".brand").click();
      await pause(450);
      assert.ok(
        await loc("video").evaluateAll((a) => a.every((v) => v.paused)),
      );
    });
    if (name === "chromium")
      await check("motion", async () => {
        await page.emulateMedia({ reducedMotion: "no-preference" });
        await page.addInitScript(() => {
          Object.defineProperty(navigator, "hardwareConcurrency", { value: 8 });
          Object.defineProperty(navigator, "deviceMemory", { value: 8 });
        });
        await page.goto(base);
        await page.waitForSelector(".swiper-initialized");
        await page.waitForFunction(
          () =>
            document.querySelector(".role-typed").textContent ===
            "Digital Marketer",
          undefined,
          { timeout: 8500 },
        );
        log("WebGL scene", await loc(".accent canvas").count());
        await loc(".role-typed").evaluate((el) =>
          Promise.all(
            el.getAnimations().map((animation) => animation.finished),
          ),
        );
        await page.screenshot({ path: folder + "/webgl.png" });
        await loc(".motion-toggle").click();
        assert.equal(
          await loc(".motion-toggle").getAttribute("aria-label"),
          "Resume motion",
        );
        await loc(".motion-toggle").click();
        await loc(".marquee-control").click();
        assert.ok(await loc(".marquee.held").count());
        await loc('[aria-label="Pause slideshow"]').click();
        assert.ok(await loc('[aria-label="Resume slideshow"]').count());
        await loc(".film").first().hover();
        await pause(600);
        assert.ok(
          await loc("video")
            .first()
            .evaluate((v) => v.muted && !v.paused),
        );
      });
    await check("console", async () =>
      assert.deepEqual([...new Set(errors)], []),
    );
  } finally {
    await browser.close();
  }
}
for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  try {
    await run(name, engine);
  } catch (e) {
    console.error(name, e.message);
    failures.push(name);
  }
}
if (failures.length) throw Error(failures.join(", "));
