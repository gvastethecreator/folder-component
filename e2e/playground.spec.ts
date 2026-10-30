import { expect, test, type Page } from "@playwright/test";

const engines = [
  ["GSAP", "gsap"],
  ["Motion", "motion"],
  ["Anime.js", "animejs"],
  ["CSS", "css"],
  ["WAAPI", "waapi"],
] as const;

const folderSelector = '[role="button"][data-animation-engine]';
const localBaseURL = `http://127.0.0.1:${process.env.PLAYWRIGHT_PORT ?? 4191}`;

async function openPlayground(page: Page) {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Folder Motion Lab" })).toBeVisible();
  await expect(page.locator(folderSelector).first()).toBeVisible();
}

function columnCount(page: Page) {
  return page.locator(folderSelector).evaluateAll((nodes) => {
    const boxes = nodes
      .map((node) => {
        const rect = node.getBoundingClientRect();
        return { x: Math.round(rect.x), y: Math.round(rect.y) };
      })
      .filter(({ x, y }) => Number.isFinite(x) && Number.isFinite(y));
    const firstRow = Math.min(...boxes.map(({ y }) => y));
    return new Set(boxes.filter(({ y }) => y <= firstRow + 8).map(({ x }) => x)).size;
  });
}

async function setRange(page: Page, name: string, value: number) {
  await page.getByRole("slider", { name }).evaluate((element, nextValue) => {
    const input = element as HTMLInputElement;
    const valueSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    valueSetter?.call(input, String(nextValue));
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }, value);
}

async function openControlSection(page: Page, title: string) {
  const section = page
    .locator(".control-section")
    .filter({ has: page.locator(".control-section-title", { hasText: title }) });
  await expect(section).toHaveCount(1);
  if (!(await section.evaluate((element) => (element as HTMLDetailsElement).open))) {
    await section.locator("summary").click();
  }
  await expect(section).toHaveAttribute("open", "");
}

test.describe("animation engines and interaction", () => {
  test("switches all five engine labels and folder markers", async ({ page }) => {
    test.setTimeout(60_000);
    const engineRequests: string[] = [];
    page.on("request", (request) => {
      if (/motionFolderEngine|animeFolderEngine/.test(request.url())) {
        engineRequests.push(request.url());
      }
    });
    await openPlayground(page);
    expect(engineRequests).toEqual([]);
    await openControlSection(page, "Animation & interaction");
    const engineGroup = page.getByRole("group", { name: "Engine" });
    const folders = page.locator(folderSelector);
    await expect(folders).toHaveCount(20);

    await engineGroup.getByRole("button", { name: "Motion", exact: true }).hover();
    await expect
      .poll(() => engineRequests.some((url) => /motionFolderEngine/.test(url)))
      .toBe(true);

    for (const [label, marker] of engines) {
      await engineGroup.getByRole("button", { name: label, exact: true }).click();
      await expect(engineGroup.getByRole("button", { name: label, exact: true })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await expect(page.locator(`[data-animation-engine="${marker}"]`)).toHaveCount(20);

      const folder = folders.first();
      const card = folder.locator(".file-card").first();
      const collapsedTransform = await card.evaluate(
        (element) => getComputedStyle(element).transform,
      );
      await folder.hover();
      await expect
        .poll(() => card.evaluate((element) => getComputedStyle(element).transform))
        .not.toBe(collapsedTransform);
      await expect(folder).toHaveAttribute("aria-expanded", "true");
      await page.mouse.move(1, 1);
      await expect(folder).toHaveAttribute("aria-expanded", "false");
    }

    expect(engineRequests.some((url) => /animeFolderEngine/.test(url))).toBe(true);
  });

  test("opens and closes a folder on pointer hover", async ({ page }) => {
    await openPlayground(page);
    const folder = page.locator(folderSelector).first();
    const adjacentFolder = page.locator(folderSelector).nth(1);
    await expect(folder).toHaveCSS("z-index", "1");
    await expect(adjacentFolder).toHaveCSS("z-index", "1");
    await expect(folder).toHaveAttribute("aria-expanded", "false");
    await folder.hover();
    await expect(folder).toHaveAttribute("aria-expanded", "true");
    await expect(folder).toHaveCSS("z-index", "50");
    await expect(adjacentFolder).toHaveCSS("z-index", "1");
    await page.screenshot({ path: "test-results/visual-proof-active-folder.png" });
    await page.mouse.move(1, 1);
    await expect(folder).toHaveAttribute("aria-expanded", "false");
    await expect(folder).toHaveCSS("z-index", "1");
  });

  test("accepts touch tap on mobile viewport", async ({ browser }) => {
    const context = await browser.newContext({
      baseURL: localBaseURL,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    try {
      await openPlayground(page);
      await openControlSection(page, "Animation & interaction");
      const folder = page.locator(folderSelector).first();
      await page
        .getByRole("group", { name: "Click" })
        .getByRole("button", { name: "Lock" })
        .click();
      await folder.tap();
      await expect(folder).toHaveAttribute("aria-expanded", "true");
    } finally {
      await context.close();
    }
  });

  test("clears interrupted Pulse and Flash feedback across controller changes", async ({
    page,
  }) => {
    await openPlayground(page);
    await openControlSection(page, "Animation & interaction");
    const folder = page.locator(folderSelector).first();
    const engineGroup = page.getByRole("group", { name: "Engine" });

    for (let index = 0; index < engines.length; index += 1) {
      const [label] = engines[index];
      const [nextLabel] = engines[(index + 1) % engines.length];
      await engineGroup.getByRole("button", { name: label, exact: true }).click();
      await folder.click();
      await page.waitForTimeout(40);
      await engineGroup.getByRole("button", { name: nextLabel, exact: true }).click();
      await expect
        .poll(() => folder.evaluate((element) => getComputedStyle(element).transform))
        .toBe("none");
    }

    await page.getByRole("group", { name: "Click" }).getByRole("button", { name: "Flash" }).click();
    const flash = folder.locator('.folder-front > div[aria-hidden="true"]');
    await folder.click();
    await page.waitForTimeout(40);
    await engineGroup.getByRole("button", { name: "Motion", exact: true }).click();
    await expect
      .poll(() => flash.evaluate((element) => getComputedStyle(element).opacity))
      .toBe("0");
  });
});

test.describe("preview modes", () => {
  test("browses one full-size folder with shared controls and responsive layout", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await openPlayground(page);
    await page.getByRole("button", { name: "Single", exact: true }).click();

    const preview = page.getByRole("region", { name: "Single folder preview" });
    const folder = preview.locator(folderSelector);
    const folderSelect = page.getByRole("combobox", { name: "Preview folder" });
    await expect(page.locator("#folders-grid")).toHaveCount(0);
    await expect(folder).toHaveCount(1);
    await expect(folder).not.toHaveClass(/folder-compact/);
    await expect(folderSelect.locator("option")).toHaveCount(20);

    await openControlSection(page, "Folder design");
    await page
      .getByRole("group", { name: "Folder shape" })
      .getByRole("button", { name: "Win 11" })
      .click();
    await setRange(page, "Cover blur", 8);
    await expect(folder).toHaveAttribute("data-folder-shape", "windows11");
    await expect(folder.locator(".folder-cover-image")).toHaveCSS("filter", "blur(8px)");
    const desktopFolderBox = await folder.boundingBox();
    const desktopPreviewBox = await preview.boundingBox();
    expect(desktopFolderBox?.width ?? 0).toBeGreaterThanOrEqual(480);
    expect((desktopFolderBox?.width ?? 0) / (desktopPreviewBox?.width ?? 1)).toBeGreaterThanOrEqual(
      0.55,
    );
    expect((desktopFolderBox?.width ?? 0) / (desktopPreviewBox?.width ?? 1)).toBeLessThanOrEqual(
      0.65,
    );

    await folderSelect.selectOption("7");
    await expect(folderSelect).toHaveValue("7");
    await page.getByRole("button", { name: "Next folder" }).click();
    await expect(folderSelect).toHaveValue("8");
    await page.getByRole("button", { name: "Previous folder" }).click();
    await expect(folderSelect).toHaveValue("7");

    await openControlSection(page, "Animation & interaction");
    await page
      .getByRole("group", { name: "Engine" })
      .getByRole("button", { name: "WAAPI", exact: true })
      .click();
    await expect(folder).toHaveAttribute("data-animation-engine", "waapi");
    const card = folder.locator(".file-card").first();
    const collapsedTransform = await card.evaluate(
      (element) => getComputedStyle(element).transform,
    );
    await folder.hover();
    await expect(folder).toHaveAttribute("aria-expanded", "true");
    await expect
      .poll(() => card.evaluate((element) => getComputedStyle(element).transform))
      .not.toBe(collapsedTransform);
    await page.screenshot({ path: "test-results/visual-proof-single-preview.png" });
    await page.mouse.move(1, 1);
    await expect(folder).toHaveAttribute("aria-expanded", "false");
    await page.screenshot({ path: "test-results/visual-proof-single-preview-closed.png" });

    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await preview.scrollIntoViewIfNeeded();
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
        .toBe(true);
      const box = await folder.boundingBox();
      expect(box?.width ?? Number.POSITIVE_INFINITY).toBeLessThanOrEqual(width - 24);
    }
    await page.screenshot({ path: "test-results/visual-proof-single-preview-mobile.png" });
  });
});

test.describe("playground controls", () => {
  test("renders the Windows 11 silhouette and isolates cover opacity and blur", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await openPlayground(page);
    await openControlSection(page, "Folder design");
    await openControlSection(page, "Surface & label");

    const shapeGroup = page.getByRole("group", { name: "Folder shape" });
    await shapeGroup.getByRole("button", { name: "Win 11" }).click();
    await expect(page.locator('[data-folder-shape="windows11"]')).toHaveCount(20);
    await shapeGroup.screenshot({ path: "test-results/visual-proof-windows11-shape-control.png" });

    const folder = page.locator(folderSelector).first();
    const front = folder.locator(".folder-front");
    const cover = front.locator(".folder-cover-image");
    const label = front.locator(".folder-label");
    const frontOutline = folder.locator(".windows11-folder-outline-front path");

    await expect
      .poll(() =>
        folder.evaluate((element) => {
          const rect = element.getBoundingClientRect();
          return Number((rect.width / rect.height).toFixed(3));
        }),
      )
      .toBe(Number((224 / 176).toFixed(3)));
    await expect
      .poll(() => front.evaluate((element) => getComputedStyle(element).clipPath))
      .toContain("windows11-folder-front");
    await expect(folder.locator(".windows11-folder-outline")).toHaveCount(2);
    const frontClipPath = folder.locator('clipPath[id^="windows11-folder-front"] path');
    const defaultFrontPath = await frontClipPath.getAttribute("d");
    await folder.scrollIntoViewIfNeeded();
    await folder.screenshot({ path: "test-results/visual-proof-windows11-reference-shape.png" });

    await setRange(page, "Tab width", 66);
    await setRange(page, "Tab height", 18);
    await setRange(page, "Corner radius", 18);
    await setRange(page, "Cover opacity", 0.45);
    await setRange(page, "Cover blur", 10);
    await setRange(page, "Border size", 2);
    await expect(cover).toHaveCSS("opacity", "0.45");
    await expect(cover).toHaveCSS("filter", "blur(10px)");
    await expect(label).toHaveCSS("filter", "none");
    await expect(frontOutline).toHaveCSS("stroke-width", "4px");
    await expect.poll(() => frontClipPath.getAttribute("d")).not.toBe(defaultFrontPath);

    await page
      .getByRole("group", { name: "Tab alignment" })
      .getByRole("button", { name: "Right" })
      .click();
    await expect(frontClipPath).toHaveAttribute("transform", /matrix\(-0\.004464/);

    await folder.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await page.screenshot({ path: "test-results/visual-proof-windows11-cover-effects.png" });

    await page.setViewportSize({ width: 390, height: 844 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
      .toBe(true);
    await folder.scrollIntoViewIfNeeded();
    await page.screenshot({ path: "test-results/visual-proof-windows11-mobile.png" });
  });

  test("keeps the customized Windows 11 silhouette functional across all engines", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await openPlayground(page);
    await openControlSection(page, "Folder design");
    await page
      .getByRole("group", { name: "Folder shape" })
      .getByRole("button", { name: "Win 11" })
      .click();
    await setRange(page, "Tab width", 66);
    await setRange(page, "Cover opacity", 0.45);
    await setRange(page, "Cover blur", 10);

    const folder = page.locator(folderSelector).first();
    const card = folder.locator(".file-card").first();
    const frontPath = folder.locator('clipPath[id^="windows11-folder-front"] path');
    const customizedPath = await frontPath.getAttribute("d");

    await openControlSection(page, "Animation & interaction");
    const engineGroup = page.getByRole("group", { name: "Engine" });
    for (const [engineLabel] of engines) {
      await engineGroup.getByRole("button", { name: engineLabel, exact: true }).click();
      const collapsedTransform = await card.evaluate(
        (element) => getComputedStyle(element).transform,
      );
      await folder.hover();
      await expect(folder).toHaveAttribute("aria-expanded", "true");
      await expect
        .poll(() => card.evaluate((element) => getComputedStyle(element).transform))
        .not.toBe(collapsedTransform);
      if (engineLabel === "GSAP") {
        await page.screenshot({ path: "test-results/visual-proof-windows11-open.png" });
      }
      await page.mouse.move(1, 1);
      await expect(folder).toHaveAttribute("aria-expanded", "false");
    }

    await expect(frontPath).toHaveAttribute("d", customizedPath ?? "");
    await expect(folder.locator(".folder-cover-image")).toHaveCSS("filter", "blur(10px)");
    await expect(folder.locator(".folder-cover-image")).toHaveCSS("opacity", "0.45");
  });

  test("uses one front clip and configurable shadows for the stacked cards", async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await openPlayground(page);
    await openControlSection(page, "Surface & label");
    const folder = page.locator(folderSelector).first();
    const front = folder.locator(".folder-front");
    const label = folder.locator(".folder-label");
    const card = folder.locator(".file-card").first();

    await expect(page.getByRole("slider", { name: "Border size" })).toHaveValue("0");
    await expect(front).toHaveCSS("clip-path", "inset(0px round 4.2px 12px 12px)");
    await expect(front.locator(":scope > img")).toHaveCSS("clip-path", "none");
    await expect
      .poll(() =>
        label.evaluate((element) => element.parentElement?.classList.contains("folder-front")),
      )
      .toBe(true);
    await expect(card).toHaveCSS("box-shadow", "rgba(0, 0, 0, 0.22) 0px 6px 18px 0px");
    await page.waitForTimeout(1500);
    await page.screenshot({ path: "test-results/visual-proof-default-unified-clip.png" });

    await setRange(page, "Shadow blur", 30);
    await setRange(page, "Shadow opacity", 0.4);
    await folder.hover();
    await expect(folder).toHaveAttribute("aria-expanded", "true");
    await expect(card).toHaveCSS("box-shadow", "rgba(0, 0, 0, 0.4) 0px 10px 30px 0px");
    await page.waitForTimeout(450);
    await page.getByRole("slider", { name: "Shadow blur" }).scrollIntoViewIfNeeded();
    await page.screenshot({ path: "test-results/visual-proof-configurable-card-shadow.png" });

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("keeps every cover unique and applies presets, palettes, layouts, and curves", async ({
    page,
  }) => {
    await openPlayground(page);
    await openControlSection(page, "Surface & label");
    await openControlSection(page, "Folder design");
    await openControlSection(page, "Animation & interaction");
    const folders = page.locator(folderSelector);
    await expect(page.getByRole("slider", { name: "Border size" })).toHaveValue("0");
    await expect(folders.first()).toHaveCSS("--folder-border-width", "0px");
    const covers = await folders.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("data-cover-image")),
    );
    expect(new Set(covers).size).toBe(20);

    await page.getByLabel("Design & behavior preset").selectOption("kinetic");
    await expect(page.locator('[data-animation-engine="animejs"]')).toHaveCount(20);
    await expect(page.locator('[data-deployment="burst"]')).toHaveCount(20);
    await expect(page.locator('[data-palette="orchid"]')).toHaveCount(20);

    await page
      .getByRole("group", { name: "Palette" })
      .getByRole("button", { name: "Ocean" })
      .click();
    await expect(page.locator('[data-palette="ocean"]')).toHaveCount(20);
    await page
      .getByRole("group", { name: "Expansion layout" })
      .getByRole("button", { name: "Orbit" })
      .click();
    await expect(page.locator('[data-deployment="orbit"]')).toHaveCount(20);
    await expect(page.getByLabel("Design & behavior preset")).toHaveValue("custom");

    await expect(
      page.getByRole("group", { name: "Curve" }).getByRole("button", { name: "Elastic" }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("slider", { name: "Stiffness" })).toBeDisabled();
  });

  test("applies tab, label, border, noise, and grid density controls", async ({ page }) => {
    await openPlayground(page);
    await openControlSection(page, "Folder design");
    await openControlSection(page, "Surface & label");
    const folders = page.locator(folderSelector);
    await expect
      .poll(() =>
        page
          .locator(".app-shell")
          .evaluate((element) => getComputedStyle(element, "::before").opacity),
      )
      .toBe("0.18");

    await page
      .getByRole("group", { name: "Tab alignment" })
      .getByRole("button", { name: "Right" })
      .click();
    await expect(page.locator('[data-tab-alignment="right"]')).toHaveCount(20);

    await setRange(page, "Tab width", 70);
    await expect
      .poll(() =>
        folders
          .first()
          .locator(".folder-tab")
          .evaluate((tab) => tab.getBoundingClientRect().width / tab.parentElement!.clientWidth),
      )
      .toBeCloseTo(0.7, 2);

    await setRange(page, "Border size", 3);
    await expect(folders.first()).toHaveCSS("--folder-border-width", "3px");
    const firstTab = folders.first().locator(".folder-tab");
    const firstTabContent = firstTab.locator(".folder-tab-content");
    await expect(firstTab).toHaveCSS(
      "clip-path",
      "polygon(18% 0px, 100% 0px, 100% 100%, 0px 100%)",
    );
    await expect(firstTabContent).toHaveCSS("top", "3px");
    await expect(firstTabContent).toHaveCSS("right", "3px");
    await expect(firstTabContent).toHaveCSS("left", "3px");
    await expect(firstTabContent).toHaveCSS("border-top-left-radius", "2px");
    await expect(firstTabContent).toHaveCSS("border-top-right-radius", "5px");
    await expect
      .poll(() =>
        firstTabContent.evaluate(
          (element) => getComputedStyle(element, "::before").backgroundImage,
        ),
      )
      .toContain("linear-gradient");
    await setRange(page, "Label opacity", 0.4);
    await setRange(page, "Backdrop blur", 16);
    await expect(folders.first().locator(".folder-label")).toHaveCSS(
      "background-color",
      "rgba(10, 10, 11, 0.4)",
    );
    await setRange(page, "Shadow blur", 28);
    await setRange(page, "Shadow opacity", 0.36);
    await expect(folders.first().locator(".file-card").first()).toHaveCSS(
      "box-shadow",
      "rgba(0, 0, 0, 0.36) 0px 10px 28px 0px",
    );
    await expect(folders.first().locator(".folder-label")).toHaveCSS(
      "backdrop-filter",
      "blur(16px)",
    );
    await expect
      .poll(() =>
        folders
          .first()
          .locator(".folder-label")
          .evaluate((label) => {
            const front = label.parentElement;
            if (!front) return false;
            const labelRect = label.getBoundingClientRect();
            const frontRect = front.getBoundingClientRect();
            return (
              labelRect.left > frontRect.left &&
              labelRect.right < frontRect.right &&
              labelRect.bottom < frontRect.bottom
            );
          }),
      )
      .toBe(true);

    await setRange(page, "Border size", 0);
    await setRange(page, "Label opacity", 1);
    const firstLabel = folders.first().locator(".folder-label");
    const firstFront = folders.first().locator(".folder-front");
    await expect(firstFront).toHaveCSS("overflow", "visible");
    await expect(firstFront).toHaveCSS("clip-path", "inset(0px round 12px 4.2px 12px 12px)");
    await expect(firstLabel).toHaveCSS("clip-path", "none");
    await expect(firstLabel).toHaveCSS("border-bottom-left-radius", "0px");
    await expect(firstLabel).toHaveCSS("border-bottom-right-radius", "0px");
    await expect(firstLabel).toHaveCSS("left", "-3px");
    await expect(firstLabel).toHaveCSS("right", "-3px");
    await expect(firstLabel).toHaveCSS("bottom", "-3px");
    await expect(firstLabel).toHaveCSS("backdrop-filter", "none");
    await expect(firstFront.locator(":scope > img")).toHaveCSS("clip-path", "none");
    await expect(firstTabContent).toHaveCSS("top", "0px");
    await expect(firstTabContent).toHaveCSS("right", "0px");
    await expect(firstTabContent).toHaveCSS("left", "0px");
    await expect
      .poll(() => firstFront.evaluate((element) => getComputedStyle(element, "::before").boxShadow))
      .toContain("inset");
    await expect
      .poll(() =>
        firstLabel.evaluate((label) => label.parentElement?.classList.contains("folder-front")),
      )
      .toBe(true);
    await page.screenshot({ path: "test-results/visual-proof-border-zero-label.png" });

    await page.getByRole("switch", { name: /Text container/i }).click();
    await expect(page.locator(".folder-label")).toHaveCount(0);

    await page.getByRole("switch", { name: /SVG noise/i }).click();
    await expect(page.locator(".app-shell")).toHaveAttribute("data-texture-enabled", "true");
    await setRange(page, "Noise intensity", 0.75);
    await expect(page.locator(".app-shell")).toHaveCSS("--noise-opacity", "0.75");
    await expect
      .poll(() =>
        page
          .locator(".app-shell")
          .evaluate((element) => getComputedStyle(element, "::before").opacity),
      )
      .toBe("0.3");
    await expect
      .poll(() => firstFront.evaluate((element) => getComputedStyle(element, "::after").opacity))
      .toBe("0.54");

    await setRange(page, "Grid density", 96);
    await expect(page.locator("#folders-grid")).toHaveAttribute("data-grid-size", "96");
  });

  test("covers code tab, theme switches, and reset", async ({ page }) => {
    await openPlayground(page);
    await openControlSection(page, "Animation & interaction");
    await openControlSection(page, "Folder design");
    const app = page.locator(".app-shell");
    const firstFolder = page.locator(folderSelector).first();
    const firstLabel = firstFolder.locator(".folder-label");
    const firstFileLabel = firstFolder.locator(".file-card-label").first();
    await expect(firstLabel).toHaveCSS("background-color", "rgba(10, 10, 11, 0.9)");
    await expect(firstLabel.locator(".folder-label-title")).toHaveCSS(
      "color",
      "rgb(245, 245, 244)",
    );

    await page
      .getByRole("group", { name: "Engine" })
      .getByRole("button", { name: "WAAPI" })
      .click();
    await page.getByRole("button", { name: "Light", exact: true }).click();
    await expect(app).toHaveAttribute("data-theme", "light");
    await expect(firstLabel).toHaveCSS("background-color", "rgba(246, 245, 241, 0.9)");
    await expect(firstLabel.locator(".folder-label-title")).toHaveCSS("color", "rgb(36, 35, 33)");
    await expect(firstFileLabel).toHaveCSS("background-color", "rgba(247, 246, 242, 0.86)");

    await page.getByRole("tab", { name: "Code" }).click();
    const codePanel = page.getByRole("tabpanel", { name: "Code" });
    const codeOutput = page.getByLabel("Generated standalone code");
    await expect(codePanel).toContainText('"animationEngine": "waapi"');
    await expect(codePanel).toContainText("export default function FolderGridDemo");
    await expect(codeOutput).not.toContainText('from "./');
    await expect(page.locator("#code-panel textarea")).toHaveCount(0);
    await expect
      .poll(() =>
        codeOutput.evaluate((element) => ({
          overflowY: getComputedStyle(element).overflowY,
          scrollHeight: element.scrollHeight,
          clientHeight: element.clientHeight,
        })),
      )
      .toEqual(
        expect.objectContaining({
          overflowY: "visible",
        }),
      );
    await expect
      .poll(() => codePanel.evaluate((element) => element.scrollHeight))
      .toBeGreaterThan(await codePanel.evaluate((element) => element.clientHeight));
    const initialPanelScroll = await codePanel.evaluate((element) => element.scrollTop);
    await codeOutput.hover();
    await page.mouse.wheel(0, 560);
    await expect
      .poll(() => codePanel.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(initialPanelScroll);
    await page.getByRole("button", { name: "Copy reusable code" }).click();
    await expect(page.getByText("Copied", { exact: true })).toBeVisible();

    await page.getByRole("tab", { name: "Controls" }).click();
    await page.getByRole("button", { name: "Reset settings" }).click();
    await openControlSection(page, "Animation & interaction");
    await expect(app).toHaveAttribute("data-theme", "dark");
    await expect(page.locator('[data-animation-engine="gsap"]')).toHaveCount(20);
    await expect(
      page.getByRole("group", { name: "Engine" }).getByRole("button", { name: "GSAP" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("honors reduced-motion media preference", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openPlayground(page);
    await openControlSection(page, "Animation & interaction");
    const engineGroup = page.getByRole("group", { name: "Engine" });
    await engineGroup.getByRole("button", { name: "CSS", exact: true }).click();
    const folder = page.locator(folderSelector).first();
    await folder.hover();
    await expect(folder).toHaveAttribute("aria-expanded", "true");
    await expect(folder.locator(".file-card").first()).toHaveCSS("transition-duration", "0s");
  });
});

test.describe("responsive layout", () => {
  for (const width of [320, 390]) {
    test(`${width}px viewport has no horizontal overflow`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 320 ? 800 : 844 });
      await openPlayground(page);
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
        .toBe(true);
      await page.screenshot({ path: `test-results/visual-proof-responsive-${width}.png` });
      const columns = await columnCount(page);
      if (width === 320) expect(columns).toBe(1);
      else expect(columns).toBeGreaterThanOrEqual(2);

      await expect(
        page
          .getByRole("group", { name: "Expansion layout" })
          .getByRole("button", { name: "Random" }),
      ).toHaveAttribute("aria-pressed", "true");
      const assignments = await page
        .locator(folderSelector)
        .evaluateAll((folders) => folders.map((folder) => folder.getAttribute("data-deployment")));
      expect(new Set(assignments).size).toBeGreaterThanOrEqual(5);

      await openControlSection(page, "Animation & interaction");
      await page
        .getByRole("group", { name: "Click" })
        .getByRole("button", { name: "Lock" })
        .click();
      const firstFolder = page.locator(folderSelector).first();
      await firstFolder.click();
      await expect(firstFolder).toHaveAttribute("aria-expanded", "true");
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
        .toBe(true);
    });
  }

  test("ultrawide viewport caps the dynamic grid at nine columns", async ({ page }) => {
    await page.setViewportSize({ width: 2560, height: 1200 });
    await openPlayground(page);
    await expect.poll(() => columnCount(page)).toBe(9);
    await page.screenshot({ path: "test-results/visual-proof-ultrawide-9-columns.png" });

    await setRange(page, "Grid density", 200);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect.poll(() => columnCount(page)).toBeLessThan(9);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
      .toBe(true);
  });
});

test("renders deterministic fallback when Pexels requests fail", async ({ page }) => {
  await page.route("https://images.pexels.com/**", (route) => route.abort());
  await openPlayground(page);
  const fallback = page.locator('[data-image-fallback="true"]');
  await expect.poll(() => fallback.count()).toBeGreaterThan(0);
  await expect(fallback.first()).toBeVisible();
  await expect(fallback.first()).toHaveAttribute("data-image-state", "fallback");
});

test("compares five engines side by side and restores settings from the URL", async ({ page }) => {
  test.setTimeout(60_000);
  await openPlayground(page);
  await page.getByRole("button", { name: "Compare", exact: true }).click();
  const compare = page.getByRole("region", { name: "Engine comparison" });
  await expect(compare.locator(folderSelector)).toHaveCount(5);

  await compare.getByRole("button", { name: "Open all" }).click();
  for (const [label] of engines) {
    await expect(compare.getByLabel(`${label} settle time`)).toHaveText(/^\d+ ms$/);
  }
  await expect(compare.getByLabel("Worst frame")).toHaveText(/^Worst frame \d+ ms$/);
  await expect(compare.getByText(/^Last run: open/)).toBeVisible();

  await openControlSection(page, "Animation & interaction");
  await page
    .getByRole("group", { name: "Engine" })
    .getByRole("button", { name: "WAAPI", exact: true })
    .click();
  await expect.poll(() => page.url()).toContain("config=");
  await page.reload();
  await expect(page.locator(folderSelector).first()).toHaveAttribute(
    "data-animation-engine",
    "waapi",
  );
});
