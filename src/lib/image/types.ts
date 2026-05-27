import { z } from "zod";

export const imageTypeSchema = z.enum([
  "poster",
  "ecommerce_main_image",
  "social_media",
  "avatar_character",
  "product_concept",
  "background",
  "cover",
]);

export const aspectRatioSchema = z.enum(["1:1", "16:9", "9:16", "4:3", "3:4"]);
export const sceneSchema = z.enum(["indoor", "outdoor", "studio", "nature", "city", "future", "festival", "solid_backdrop"]);
export const compositionSchema = z.enum(["centered", "rule_of_thirds", "symmetrical", "close_up", "top_down", "low_angle", "whitespace", "wide_scene"]);
export const whitespaceSchema = z.enum(["none", "top", "bottom", "left", "right", "all_sides", "large"]);
export const lightingSchema = z.enum(["natural", "soft_studio", "high_contrast", "backlight", "neon", "golden_hour", "cinematic"]);
export const colorToneSchema = z.enum(["warm", "cool", "black_gold", "high_saturation", "low_saturation", "morandi", "fresh_bright", "dark_premium"]);
export const cameraSchema = z.enum(["wide_angle", "standard", "telephoto", "macro", "shallow_depth", "bird_eye", "low_angle"]);
export const textureSchema = z.enum(["glass", "metal", "wood", "fabric", "ceramic", "plastic", "leather", "matte", "glossy"]);
export const styleSchema = z.enum(["realistic_photo", "three_d_render", "illustration", "minimal", "cinematic", "guochao", "watercolor", "cyberpunk"]);
export const styleStrengthSchema = z.enum(["subtle", "medium", "strong"]);

export const generationFormSchema = z.object({
  imageType: imageTypeSchema,
  aspectRatio: aspectRatioSchema,
  subject: z.string().trim().min(6).max(500),
  scene: sceneSchema,
  composition: compositionSchema,
  whitespace: whitespaceSchema,
  lighting: lightingSchema,
  colorTone: colorToneSchema,
  camera: cameraSchema,
  texture: textureSchema,
  primaryStyle: styleSchema,
  secondaryStyles: z.array(styleSchema).max(2).default([]),
  styleStrength: styleStrengthSchema,
  extraRequirements: z.string().trim().max(600).default(""),
});

export type GenerationFormValues = z.infer<typeof generationFormSchema>;
