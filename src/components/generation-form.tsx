"use client";

import { FormEvent, useState } from "react";
import { getStoredOpenAIKey } from "./api-key-panel";
import { UpgradeDialog } from "./upgrade-dialog";
import type { GenerationFormValues } from "@/lib/image/types";

const imageTypes = [
  ["poster", "海报"],
  ["ecommerce_main_image", "电商主图"],
  ["social_media", "社媒配图"],
  ["avatar_character", "头像/角色"],
  ["product_concept", "产品概念图"],
  ["background", "背景图"],
  ["cover", "封面图"],
] as const;

const optionGroups = {
  aspectRatio: [["1:1", "1:1"], ["16:9", "16:9"], ["9:16", "9:16"], ["4:3", "4:3"], ["3:4", "3:4"]],
  scene: [["studio", "工作室"], ["indoor", "室内"], ["outdoor", "户外"], ["nature", "自然"], ["city", "城市街头"], ["future", "未来科技"], ["festival", "节日活动"], ["solid_backdrop", "纯色棚拍"]],
  composition: [["centered", "居中构图"], ["rule_of_thirds", "三分法"], ["symmetrical", "对称构图"], ["close_up", "近景特写"], ["top_down", "俯视"], ["low_angle", "仰视"], ["whitespace", "留白构图"], ["wide_scene", "场景全景"]],
  whitespace: [["none", "无要求"], ["top", "顶部留白"], ["bottom", "底部留白"], ["left", "左侧留白"], ["right", "右侧留白"], ["all_sides", "四周留白"], ["large", "大面积留白"]],
  lighting: [["soft_studio", "柔和棚灯"], ["natural", "自然光"], ["high_contrast", "强对比光"], ["backlight", "逆光"], ["neon", "霓虹光"], ["golden_hour", "晨昏光"], ["cinematic", "电影布光"]],
  colorTone: [["warm", "暖色"], ["cool", "冷色"], ["black_gold", "黑金"], ["high_saturation", "高饱和"], ["low_saturation", "低饱和"], ["morandi", "莫兰迪"], ["fresh_bright", "清新明亮"], ["dark_premium", "暗调高级"]],
  camera: [["standard", "标准镜头"], ["wide_angle", "广角"], ["telephoto", "长焦压缩"], ["macro", "微距"], ["shallow_depth", "浅景深"], ["bird_eye", "鸟瞰"], ["low_angle", "低角度"]],
  texture: [["glass", "玻璃"], ["metal", "金属"], ["wood", "木质"], ["fabric", "布料"], ["ceramic", "陶瓷"], ["plastic", "塑料"], ["leather", "皮革"], ["matte", "哑光"], ["glossy", "高光" ]],
  primaryStyle: [["realistic_photo", "写实摄影"], ["three_d_render", "3D 渲染"], ["illustration", "插画"], ["minimal", "极简"], ["cinematic", "电影感"], ["guochao", "国潮"], ["watercolor", "水彩"], ["cyberpunk", "赛博朋克"]],
  styleStrength: [["subtle", "轻微"], ["medium", "中等"], ["strong", "强烈"]],
} as const;

const defaultValues: GenerationFormValues = {
  imageType: "ecommerce_main_image",
  aspectRatio: "1:1",
  subject: "",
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
  extraRequirements: "",
};

type GenerateResult = {
  ok: boolean;
  imageUrl?: string;
  finalPrompt?: string;
  chineseSummary?: string;
  error?: string;
};

function SelectField({ label, value, options, onChange }: { label: string; value: string; options: readonly (readonly [string, string])[]; onChange: (value: string) => void }) {
  return (
    <label className="block text-sm font-bold text-[#3a2a20]">
      {label}
      <select className="mt-2 w-full rounded-xl border border-[#ead8c7] bg-white p-3 font-normal" value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>{optionLabel}</option>
        ))}
      </select>
    </label>
  );
}

export function GenerationForm({ credits }: { credits: number }) {
  const [formValues, setFormValues] = useState<GenerationFormValues>(defaultValues);
  const [statusMessage, setStatusMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);

  function update<K extends keyof GenerationFormValues>(key: K, value: GenerationFormValues[K]) {
    setFormValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatusMessage("");
    setResult(null);
    setShowUpgrade(false);

    const apiKey = getStoredOpenAIKey();
    if (!apiKey) {
      setStatusMessage("请先填写并保存 OpenAI API Key，然后再生成图片。");
      return;
    }

    if (credits < 1) {
      setShowUpgrade(true);
      setStatusMessage("平台积分不足，未调用 OpenAI。请查看升级入口。");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey, formValues }),
      });
      const data = (await response.json()) as GenerateResult;
      if (!response.ok && data.error === "insufficient_credits") {
        setShowUpgrade(true);
        setStatusMessage("平台积分不足，未调用 OpenAI。请查看升级入口。");
        return;
      }
      setResult(data);
      setStatusMessage(data.ok ? "生成成功，已保存到历史。" : `生成失败：${data.error ?? "未知错误"}`);
    } catch {
      setStatusMessage("网络或服务异常，请稍后再试。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-[2rem] bg-[#fffaf3]/90 p-6 shadow-xl shadow-[#7b4a2d]/10">
      <UpgradeDialog open={showUpgrade} />
      <div className="mb-6">
        <p className="text-sm font-black uppercase tracking-[0.3em] text-[#9b5b35]">专业图片 brief</p>
        <h1 className="mt-3 font-[var(--font-display)] text-4xl font-black">把中文需求变成英文专业 prompt。</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <SelectField label="图片类型" value={formValues.imageType} options={imageTypes} onChange={(value) => update("imageType", value as GenerationFormValues["imageType"])} />
        <SelectField label="画面比例" value={formValues.aspectRatio} options={optionGroups.aspectRatio} onChange={(value) => update("aspectRatio", value as GenerationFormValues["aspectRatio"])} />
        <label className="block text-sm font-bold text-[#3a2a20] md:col-span-2">
          主体描述
          <textarea className="mt-2 min-h-28 w-full rounded-xl border border-[#ead8c7] bg-white p-3 font-normal" value={formValues.subject} onChange={(event) => update("subject", event.target.value)} placeholder="例如：一瓶高端白茶护肤精华，透明玻璃瓶，银色瓶盖" />
        </label>
        <SelectField label="场景" value={formValues.scene} options={optionGroups.scene} onChange={(value) => update("scene", value as GenerationFormValues["scene"])} />
        <SelectField label="构图" value={formValues.composition} options={optionGroups.composition} onChange={(value) => update("composition", value as GenerationFormValues["composition"])} />
        <SelectField label="留白" value={formValues.whitespace} options={optionGroups.whitespace} onChange={(value) => update("whitespace", value as GenerationFormValues["whitespace"])} />
        <SelectField label="光线" value={formValues.lighting} options={optionGroups.lighting} onChange={(value) => update("lighting", value as GenerationFormValues["lighting"])} />
        <SelectField label="色调" value={formValues.colorTone} options={optionGroups.colorTone} onChange={(value) => update("colorTone", value as GenerationFormValues["colorTone"])} />
        <SelectField label="镜头语言" value={formValues.camera} options={optionGroups.camera} onChange={(value) => update("camera", value as GenerationFormValues["camera"])} />
        <SelectField label="材质质感" value={formValues.texture} options={optionGroups.texture} onChange={(value) => update("texture", value as GenerationFormValues["texture"])} />
        <SelectField label="主风格" value={formValues.primaryStyle} options={optionGroups.primaryStyle} onChange={(value) => update("primaryStyle", value as GenerationFormValues["primaryStyle"])} />
        <SelectField label="风格强度" value={formValues.styleStrength} options={optionGroups.styleStrength} onChange={(value) => update("styleStrength", value as GenerationFormValues["styleStrength"])} />
        <label className="block text-sm font-bold text-[#3a2a20] md:col-span-2">
          补充要求
          <textarea className="mt-2 min-h-24 w-full rounded-xl border border-[#ead8c7] bg-white p-3 font-normal" value={formValues.extraRequirements} onChange={(event) => update("extraRequirements", event.target.value)} placeholder="例如：适合电商详情页首屏展示，不要文字，不要水印" />
        </label>
      </div>

      <button className="mt-6 w-full rounded-2xl bg-[#221a14] px-5 py-4 font-black text-white disabled:opacity-60" disabled={isSubmitting} type="submit">
        {isSubmitting ? "生成中..." : "生成图片"}
      </button>
      {statusMessage ? <p className="mt-4 rounded-xl bg-[#f3d7bd] p-3 text-sm font-semibold text-[#5b341f]">{statusMessage}</p> : null}
      {result?.imageUrl ? (
        <div className="mt-6 overflow-hidden rounded-2xl border border-[#ead8c7] bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={result.imageUrl} alt={result.chineseSummary ?? "生成图片"} className="w-full object-cover" />
          {result.finalPrompt ? <pre className="whitespace-pre-wrap p-4 text-xs leading-6 text-[#6f5b4c]">{result.finalPrompt}</pre> : null}
        </div>
      ) : null}
    </form>
  );
}
