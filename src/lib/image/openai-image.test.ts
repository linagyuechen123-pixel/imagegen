import { describe, expect, it } from "vitest";
import { mapAspectRatioToImageSize } from "./openai-image";

describe("mapAspectRatioToImageSize", () => {
  it("maps square, landscape, and portrait ratios", () => {
    expect(mapAspectRatioToImageSize("1:1")).toBe("1024x1024");
    expect(mapAspectRatioToImageSize("16:9")).toBe("1536x1024");
    expect(mapAspectRatioToImageSize("9:16")).toBe("1024x1536");
  });
});
