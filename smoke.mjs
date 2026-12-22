import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  p.setDefaultTimeout(4000);
  p.on("pageerror", console.error);
  await p.goto("http://localhost:5173");
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  await p.waitForSelector(".plot path");
  await p.waitForTimeout(500);
  await p.screenshot({ path: "/tmp/view.png" });
  await p.setViewportSize({ width: 390, height: 840 });
  await p.waitForTimeout(300);
  assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
  await click("Add habit");
  await p.getByPlaceholder("Caffeine").fill("Tea");
  await p.getByPlaceholder("cups").fill("cups");
  await click("Save habit");
  await click("Log day");
  await p.getByLabel("Fell asleep").fill("23:30");
  await p.getByLabel("Woke up").fill("07:30");
  await p.getByLabel("Minutes awake").fill("15");
  await p.getByLabel("Tea (cups)").fill("2");
  await p.locator(".scale").nth(1).getByText("9", { exact: true }).click();
  await p.locator("textarea").fill("Felt good");
  await click("Save entry");
  await p.reload();
  await p.getByText("7h 45m", { exact: true }).waitFor();
  await click("History");
  await p.getByText("Felt good").click();
  await p.getByLabel("Minutes awake").fill("30");
  await click("Save entry");
  await p.getByText(/Sleep 7h 30m/).waitFor();
  await click("Experiments");
  await p.getByText(/Tea · cups/).waitFor();
} finally {
  await browser.close();
}
