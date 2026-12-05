const { test, expect } = require("@playwright/test");

const SECTIONS = [
  { id: "#how", name: "How it works" },
  { id: "#features", name: "What it does" },
  { id: "#pricing", name: "Pricing" },
  { id: "#faq", name: "FAQ" },
];

// Every element inside the section must fit the viewport. Elements that
// intentionally truncate their text (text-overflow: ellipsis) are exempt.
function measureSection(sectionId) {
  const root = document.documentElement;
  const section = document.querySelector(sectionId);
  if (!section) return { missing: true };

  const viewportWidth = root.clientWidth;
  const offenders = [];

  for (const node of section.querySelectorAll("*")) {
    const rect = node.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;

    const style = getComputedStyle(node);
    const truncatesOnPurpose = style.textOverflow === "ellipsis";
    const outside = rect.right > viewportWidth + 1 || rect.left < -1;

    if (outside && !truncatesOnPurpose) {
      offenders.push({
        tag: node.tagName.toLowerCase(),
        className: String(node.className || "").slice(0, 60),
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        text: (node.textContent || "").trim().slice(0, 40),
      });
    }
  }

  return {
    viewportWidth,
    documentScrollWidth: root.scrollWidth,
    offenders,
  };
}

for (const section of SECTIONS) {
  test(`${section.name} section fits the viewport without overflow`, async ({ page }) => {
    await page.goto("/");
    await page.locator(section.id).scrollIntoViewIfNeeded();

    const result = await page.evaluate(measureSection, section.id);
    expect(result.missing, `${section.id} not found on the page`).toBeUndefined();

    expect(
      result.documentScrollWidth,
      `page scrolls sideways at ${result.viewportWidth}px`
    ).toBeLessThanOrEqual(result.viewportWidth + 1);

    expect(
      result.offenders,
      `elements extend past the ${result.viewportWidth}px viewport in ${section.id}`
    ).toEqual([]);
  });
}

test("page never scrolls sideways on a mobile viewport", async ({ page }) => {
  await page.goto("/");

  const { clientWidth, scrollWidth } = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));

  expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
});
