import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import StyleFolder from "./StyleFolder";
import { STYLES_DATA } from "../data/stylesData";
import { folderLayers } from "folder-core";
import type { SpringSettings } from "../types";

const springSettings: SpringSettings = { stiffness: 185, damping: 14, mass: 1.0 };

const baseProps = {
  orientation: "vertical" as const,
  springSettings,
  spacingMultiplier: 1.0,
  visibleCardsCount: 3,
  fanDirection: "symmetrical" as const,
  fanAngle: 6,
  coverTilt: -12,
  deploymentStyle: "fan" as const,
  staggerDelay: 0.03,
  clickBehavior: "pulse" as const,
  transitionCurve: "spring" as const,
  folderShape: "vertical" as const,
  cardStyle: "folder" as const,
};

describe("StyleFolder", () => {
  it("renders the folder title and cover image", () => {
    const folder = STYLES_DATA[0];
    render(<StyleFolder folder={folder} {...baseProps} />);

    expect(screen.getByText(folder.title)).toBeInTheDocument();
    const cover = screen.getByAltText(folder.title);
    expect(cover).toBeInTheDocument();
    expect(cover).toHaveAttribute("width", "800");
    expect(cover).toHaveAttribute("height", "1000");
    expect(cover).toHaveAttribute("srcset");
    expect(screen.getByRole("button", { name: new RegExp(folder.title, "i") })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.getByRole("button", { name: new RegExp(folder.title, "i") })).toHaveAttribute(
      "data-deployment",
      "fan",
    );
    expect(screen.getByRole("button", { name: new RegExp(folder.title, "i") })).toHaveAttribute(
      "data-animation-engine",
      "gsap",
    );
    expect(screen.getByText(folder.title)).toHaveAttribute("title", folder.title);
    expect(screen.getByText(folder.title).closest(".folder-label")?.parentElement).toHaveClass(
      "folder-front",
    );
  });

  it("renders one card image per visible file", () => {
    const folder = STYLES_DATA[0];
    const visible = folder.files.slice(0, baseProps.visibleCardsCount);
    render(<StyleFolder folder={folder} {...baseProps} />);

    for (const file of visible) {
      expect(screen.getByAltText(file.name)).toBeInTheDocument();
    }
  });

  it("does not render files beyond visibleCardsCount", () => {
    const folder = STYLES_DATA[0];
    render(<StyleFolder folder={folder} {...baseProps} />);

    const hidden = folder.files.slice(baseProps.visibleCardsCount);
    for (const file of hidden) {
      expect(screen.queryByAltText(file.name)).not.toBeInTheDocument();
    }
  });

  it("keeps hover, focus, and toggle-lock state accessible", () => {
    const folder = STYLES_DATA[0];
    const { rerender } = render(
      <StyleFolder folder={folder} {...baseProps} clickBehavior="toggle" />,
    );
    const button = screen.getByRole("button", { name: new RegExp(folder.title, "i") });

    fireEvent.pointerEnter(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    fireEvent.pointerLeave(button);
    expect(button).toHaveAttribute("aria-expanded", "false");

    fireEvent.focus(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    fireEvent.blur(button);
    expect(button).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("PINNED")).toBeInTheDocument();

    rerender(<StyleFolder folder={folder} {...baseProps} clickBehavior="pulse" />);
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("PINNED")).not.toBeInTheDocument();
  });

  it("raises only the active folder above adjacent folders", () => {
    render(
      <>
        <StyleFolder folder={STYLES_DATA[0]} {...baseProps} />
        <StyleFolder folder={STYLES_DATA[1]} {...baseProps} />
      </>,
    );
    const active = screen.getByRole("button", { name: new RegExp(STYLES_DATA[0].title, "i") });
    const adjacent = screen.getByRole("button", {
      name: new RegExp(STYLES_DATA[1].title, "i"),
    });

    expect(active).toHaveStyle({ zIndex: "1" });
    expect(adjacent).toHaveStyle({ zIndex: "1" });
    fireEvent.pointerEnter(active);
    expect(active).toHaveStyle({ zIndex: "50" });
    expect(adjacent).toHaveStyle({ zIndex: "1" });
    fireEvent.pointerLeave(active);
    expect(active).toHaveStyle({ zIndex: "1" });
  });

  it("renders a deterministic image-free neutral tone variant", () => {
    const folder = STYLES_DATA[0];
    const { container } = render(
      <StyleFolder
        folder={folder}
        {...baseProps}
        visualSource="tone"
        tabFill="color"
        tabColor="#22c55e"
        textureEnabled
      />,
    );

    expect(container.querySelectorAll("img")).toHaveLength(0);
    expect(screen.getByRole("button", { name: new RegExp(folder.title, "i") })).toHaveAttribute(
      "data-visual-source",
      "tone",
    );
    expect(screen.getByRole("button", { name: new RegExp(folder.title, "i") })).toHaveAttribute(
      "data-texture-enabled",
      "true",
    );
    expect(screen.getAllByRole("img")).toHaveLength(4);
  });

  it("applies tab geometry, border geometry, and optional label settings", () => {
    const folder = STYLES_DATA[0];
    const { container } = render(
      <StyleFolder
        folder={folder}
        {...baseProps}
        compact
        gridItemSize={156}
        tabAlignment="right"
        tabWidth={68}
        tabHeight={18}
        labelVisible={false}
        labelOpacity={0.4}
        labelBackdropBlur={16}
        folderBorderWidth={2.5}
        folderBorderOpacity={0.45}
        cardShadowBlur={26}
        cardShadowOpacity={0.4}
        folderRadius={20}
      />,
    );
    const button = screen.getByRole("button", { name: new RegExp(folder.title, "i") });

    expect(button).toHaveAttribute("data-tab-alignment", "right");
    expect(button).toHaveAttribute("data-label-visible", "false");
    expect(button).toHaveStyle({
      width: "min(100%, 156px)",
      "--folder-border-width": "2.5px",
      "--folder-border-opacity": "45%",
      "--folder-radius": "20px",
    });
    const tab = container.querySelector<HTMLElement>(".folder-tab")!;
    expect(tab.style.width).toBe("68%");
    expect(tab.style.height).toBe("18px");
    expect(tab.style.top).toBe("-18px");
    expect(container.querySelector<HTMLElement>(".file-card")!.style.boxShadow).toBe(
      "0 9px 26px rgb(var(--folder-shadow-rgb) / 0.4)",
    );
    expect(container.querySelector(".folder-label")).not.toBeInTheDocument();
  });

  it("renders the supplied Windows 11 silhouette and isolated cover effects", () => {
    const folder = STYLES_DATA[0];
    const { container } = render(
      <StyleFolder
        folder={folder}
        {...baseProps}
        folderShape="windows11"
        tabAlignment="right"
        coverImageOpacity={0.55}
        coverImageBlur={9}
        folderBorderWidth={2}
      />,
    );
    const button = screen.getByRole("button", { name: new RegExp(folder.title, "i") });
    const cover = screen.getByAltText(folder.title);

    expect(button).toHaveAttribute("data-folder-shape", "windows11");
    expect(cover.style.opacity).toBe("0.55");
    expect(cover.style.filter).toBe("blur(9px)");
    const backClip = container.querySelector<HTMLElement>(".folder-back")!.style.clipPath;
    const frontClip = container.querySelector<HTMLElement>(".folder-front")!.style.clipPath;
    expect(
      container.querySelector(`clipPath[id="${backClip.match(/#([^")]+)/)?.[1]}"]`),
    ).toBeInTheDocument();
    expect(
      container.querySelector(`clipPath[id="${frontClip.match(/#([^")]+)/)?.[1]}"]`),
    ).toBeInTheDocument();
    expect(cover).toHaveClass("folder-cover-image");
    expect(container.querySelectorAll(".windows11-folder-outline")).toHaveLength(2);
    const { back, front } = folderLayers();
    expect(container.querySelector(`path[d="${back}"]`)).toBeInTheDocument();
    expect(container.querySelector(`path[d="${front}"]`)).toBeInTheDocument();
    expect(container.querySelector(".folder-label")).toContainElement(
      screen.getByText(folder.title),
    );
  });

  it("replaces every failed remote image with an inspectable neutral fallback", () => {
    const folder = STYLES_DATA[0];
    const { container } = render(<StyleFolder folder={folder} {...baseProps} />);
    const remoteImages = [...container.querySelectorAll("img")];

    expect(remoteImages).toHaveLength(baseProps.visibleCardsCount + 2);
    remoteImages.forEach((image) => fireEvent.error(image));

    expect(container.querySelectorAll("img")).toHaveLength(0);
    const fallbacks = container.querySelectorAll('[data-image-fallback="true"]');
    expect(fallbacks).toHaveLength(remoteImages.length);
    fallbacks.forEach((fallback) => {
      expect(fallback).toHaveAttribute("data-image-state", "fallback");
      expect(fallback).toHaveStyle({ backgroundColor: expect.stringMatching(/^hsl\(/) });
    });
    expect(screen.getByRole("img", { name: folder.title })).toHaveAttribute(
      "data-image-state",
      "fallback",
    );
  });

  it.each(["gsap", "motion", "animejs", "css", "waapi"] as const)(
    "initializes the %s engine and preserves folder interaction state",
    (animationEngine) => {
      const folder = STYLES_DATA[0];
      render(
        <StyleFolder
          folder={folder}
          {...baseProps}
          animationEngine={animationEngine}
          clickBehavior="toggle"
        />,
      );
      const button = screen.getByRole("button", { name: new RegExp(folder.title, "i") });

      expect(button).toHaveAttribute("data-animation-engine", animationEngine);
      fireEvent.click(button);
      expect(button).toHaveAttribute("aria-expanded", "true");
    },
  );

  it("uses CSS transitions and keyframe feedback in the CSS engine", () => {
    const folder = STYLES_DATA[0];
    const { container } = render(
      <StyleFolder folder={folder} {...baseProps} animationEngine="css" />,
    );
    const button = screen.getByRole("button", { name: new RegExp(folder.title, "i") });

    fireEvent.pointerEnter(button);
    expect(container.querySelector(".file-card")).toHaveStyle({
      transitionProperty: "transform",
    });

    fireEvent.click(button);
    expect(button).toHaveClass("is-css-pulsing");
  });

  it("uses Element.animate when the WAAPI engine is available", () => {
    const animation = {
      cancel: vi.fn(),
      commitStyles: vi.fn(),
      onfinish: null,
    } as unknown as Animation;
    const animate = vi.fn(
      (_keyframes: Keyframe[] | PropertyIndexedKeyframes, _options?: KeyframeAnimationOptions) =>
        animation,
    );
    Object.defineProperty(HTMLElement.prototype, "animate", {
      configurable: true,
      value: animate,
    });

    try {
      const folder = STYLES_DATA[0];
      render(<StyleFolder folder={folder} {...baseProps} animationEngine="waapi" />);
      const button = screen.getByRole("button", { name: new RegExp(folder.title, "i") });

      fireEvent.pointerEnter(button);
      expect(animate).toHaveBeenCalled();
      expect(animate.mock.calls.some((call) => call[1]?.fill === "forwards")).toBe(true);
    } finally {
      Reflect.deleteProperty(HTMLElement.prototype, "animate");
    }
  });
});
