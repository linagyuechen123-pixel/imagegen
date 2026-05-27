import { describe, expect, it } from "vitest";
import { generationFormSchema } from "./types";

const validForm = {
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

describe("generationFormSchema", () => {
  it("accepts a complete professional brief", () => {
    expect(generationFormSchema.parse(validForm)).toEqual(validForm);
  });

  it("rejects more than two secondary styles", () => {
    const result = generationFormSchema.safeParse({
      ...validForm,
      secondaryStyles: ["minimal", "cinematic", "watercolor"],
    });
    expect(result.success).toBe(false);
  });

  it("requires a meaningful subject", () => {
    const result = generationFormSchema.safeParse({ ...validForm, subject: "短" });
    expect(result.success).toBe(false);
  });
});
