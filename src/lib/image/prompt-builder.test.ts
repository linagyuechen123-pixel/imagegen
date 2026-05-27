import { describe, expect, it } from "vitest";
import { buildImagePrompt } from "./prompt-builder";
import type { GenerationFormValues } from "./types";

const form: GenerationFormValues = {
  imageType: "ecommerce_main_image",
  aspectRatio: "1:1",
  subject: "一瓶高端白茶护肤精华，透明玻璃瓶，银色瓶盖",
  scene: "studio",
  composition: "centered",
  whitespace: "right",
  lighting: "soft_studio",
  colorTone: "warm",
  camera: "standard",
  texture: "glass",
  primaryStyle: "realistic_photo",
  secondaryStyles: ["minimal", "cinematic"],
  styleStrength: "medium",
  extraRequirements: "适合电商详情页首屏展示",
};

describe("buildImagePrompt", () => {
  it("builds a Chinese summary and English prompt", () => {
    const result = buildImagePrompt(form);
    expect(result.chineseSummary).toContain("高端白茶护肤精华");
    expect(result.finalPrompt).toContain("Subject:");
    expect(result.finalPrompt).toContain("Purpose:");
    expect(result.finalPrompt).toContain("realistic commercial photography");
    expect(result.finalPrompt).toContain("Do not add random text");
  });
});
