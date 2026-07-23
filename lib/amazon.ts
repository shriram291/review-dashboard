import { BrowserContext, chromium, Page } from "playwright";

export async function launchBrowser(): Promise<BrowserContext> {
  return chromium.launchPersistentContext("./amazon-profile", {
    headless: false,
    viewport: {
      width: 1440,
      height: 900,
    },
    locale: "en-IN",
    timezoneId: "Asia/Kolkata",
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
  });
}

export async function createPage(
  context: BrowserContext
): Promise<Page> {
  const pages = context.pages();

  const page =
    pages.length > 0
      ? pages[0]
      : await context.newPage();

  await page.setExtraHTTPHeaders({
    "Accept-Language": "en-IN,en;q=0.9",
  });

  return page;
}