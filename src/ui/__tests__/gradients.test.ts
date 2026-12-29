import { darkPalette, lightPalette } from "@/lib/theme";
import { backdropFade, heroScrim } from "@/ui/gradients";

describe("cinema gradient tokens", () => {
  it("heroScrim fades transparent into the page background", () => {
    const scrim = heroScrim(darkPalette);
    expect(scrim.colors[0]).toBe("transparent");
    expect(scrim.colors[1]).toBe(darkPalette.bg);
    expect(scrim.direction).toBe("vertical");
  });

  it("backdropFade blends the elevated surface into the background", () => {
    const fade = backdropFade(lightPalette);
    expect(fade.colors[0]).toBe(lightPalette.bgElevated);
    expect(fade.colors[1]).toBe(lightPalette.bg);
    expect(fade.direction).toBe("vertical");
  });

  it("tokens resolve per palette (dark vs light differ)", () => {
    expect(heroScrim(darkPalette).colors[1]).not.toBe(heroScrim(lightPalette).colors[1]);
    expect(backdropFade(darkPalette).colors[0]).not.toBe(backdropFade(lightPalette).colors[0]);
  });
});
