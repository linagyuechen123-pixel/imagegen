import type { GenerationFormValues } from "./types";
import {
  compositionOptions,
  imageTypeOptions,
  sceneOptions,
  styleOptions,
  whitespaceOptions,
} from "./form-options";

const lightingPrompt: Record<GenerationFormValues["lighting"], string> = {
  natural: "natural light",
  soft_studio: "soft professional studio lighting",
  high_contrast: "high-contrast dramatic lighting",
  backlight: "elegant backlighting",
  neon: "neon lighting",
  golden_hour: "warm golden-hour light",
  cinematic: "cinematic lighting setup",
};

const colorPrompt: Record<GenerationFormValues["colorTone"], string> = {
  warm: "warm color palette",
  cool: "cool color palette",
  black_gold: "black and gold premium palette",
  high_saturation: "high-saturation colors",
  low_saturation: "low-saturation refined colors",
  morandi: "soft Morandi-inspired palette",
  fresh_bright: "fresh and bright palette",
  dark_premium: "dark premium palette",
};

const cameraPrompt: Record<GenerationFormValues["camera"], string> = {
  wide_angle: "wide-angle view",
  standard: "standard commercial lens perspective",
  telephoto: "telephoto compression",
  macro: "macro detail view",
  shallow_depth: "shallow depth of field",
  bird_eye: "bird's-eye view",
  low_angle: "low-angle camera view",
};

const texturePrompt: Record<GenerationFormValues["texture"], string> = {
  glass: "glass material details",
  metal: "metal material details",
  wood: "wood texture details",
  fabric: "fabric texture details",
  ceramic: "ceramic material details",
  plastic: "premium plastic material details",
  leather: "leather texture details",
  matte: "matte finish",
  glossy: "glossy finish",
};

const strengthPrompt: Record<GenerationFormValues["styleStrength"], string> = {
  subtle: "Use the style subtly and keep the image broadly commercial.",
  medium: "Use the style clearly while keeping the image practical and polished.",
  strong: "Use the style strongly while preserving subject clarity and professional quality.",
};

function promptFor(options: { value: string; prompt: string }[], value: string) {
  return options.find((option) => option.value === value)?.prompt ?? value;
}

export function buildImagePrompt(values: GenerationFormValues) {
  const purpose = promptFor(imageTypeOptions, values.imageType);
  const scene = promptFor(sceneOptions, values.scene);
  const composition = promptFor(compositionOptions, values.composition);
  const whitespace = promptFor(whitespaceOptions, values.whitespace);
  const primaryStyle = promptFor(styleOptions, values.primaryStyle);
  const secondaryStyles = values.secondaryStyles.map((style) => promptFor(styleOptions, style));

  const chineseSummary = `${values.subject}；用途：${purpose}；比例：${values.aspectRatio}；构图：${composition}；场景：${scene}`;

  const finalPrompt = [
    `Subject: ${values.subject}`,
    `Purpose: Create ${purpose}.`,
    `Aspect Ratio: ${values.aspectRatio}.`,
    `Composition: ${composition}; ${whitespace}.`,
    `Scene: ${scene}.`,
    `Style: Primary style is ${primaryStyle}. Secondary styles: ${secondaryStyles.length ? secondaryStyles.join(", ") : "none"}. ${strengthPrompt[values.styleStrength]}`,
    `Lighting: ${lightingPrompt[values.lighting]}.`,
    `Color Palette: ${colorPrompt[values.colorTone]}.`,
    `Camera / View: ${cameraPrompt[values.camera]}.`,
    `Texture / Material: ${texturePrompt[values.texture]}.`,
    values.extraRequirements ? `Additional Requirements: ${values.extraRequirements}` : "Additional Requirements: none.",
    "Text Safety: Do not add random text, fake logos, watermarks, signatures, or unreadable typography unless explicitly requested.",
    "Negative Guidance: Avoid low resolution, distorted anatomy, malformed objects, messy backgrounds, oversharpening, watermark-like artifacts, and incorrect text.",
  ].join("\n");

  return { chineseSummary, finalPrompt };
}
