# AI Image Generator MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a deployable AI image generation website where users log in, store their own OpenAI API Key locally, generate images from structured Chinese fields, spend platform credits, and review generation history.

**Architecture:** Use one Next.js App Router project as the full-stack application. Supabase handles Auth, Postgres, Row Level Security, and Storage; the Next.js API route validates the user session, builds the English image prompt, calls OpenAI with the user-supplied key, stores the image, writes history, and deducts one platform credit after successful persistence.

**Tech Stack:** Next.js, TypeScript, Tailwind CSS, Supabase Auth/Postgres/Storage, OpenAI JavaScript SDK, Zod, Vitest, React Testing Library, Playwright, Vercel.

---

## 大白话目标

这份计划的目的，是把“从空项目到可上线 MVP”拆成可执行的小步骤。每一步都有成功标志，方便后续边做边验证，而不是一口气写完才发现登录、积分或图片保存哪里断了。

## 风险边界

- 运行项目脚手架和安装依赖会写入大量项目文件，这是正常开发操作。
- 配置 Supabase、Vercel、OpenAI 测试 Key 会涉及外部账号，执行到对应任务前必须再次提醒用户风险。
- 用户 OpenAI API Key 只允许存在浏览器本地和单次请求内，不允许写入 Supabase、日志、Cookie、环境变量或 Git。
- 生图模型目标使用 image 2，代码常量写为 `gpt-image-2`。实现前必须用用户账号或官方文档校验该账号可用的准确模型 ID；如果 OpenAI 控制台或官方文档给出的正式 ID 不同，只修改这一处模型常量。
- `.env.local`、`.superpowers/`、`.next/`、`node_modules/`、`.vercel/` 不提交。

## 文件结构

- `package.json`：脚本和依赖。
- `.env.example`：环境变量模板，不含真实密钥。
- `supabase/migrations/0001_initial_schema.sql`：表、RLS、注册送积分触发器、扣积分 RPC。
- `src/app/page.tsx`：首页。
- `src/app/login/page.tsx`：登录/注册。
- `src/app/generate/page.tsx`：生图工作台。
- `src/app/history/page.tsx`：生成历史。
- `src/app/upgrade/page.tsx`：升级占位页。
- `src/app/api/generate-image/route.ts`：生图接口。
- `src/components/api-key-panel.tsx`：本地 API Key 面板。
- `src/components/generation-form.tsx`：结构化生图表单。
- `src/components/history-card.tsx`：历史卡片。
- `src/components/site-header.tsx`：导航。
- `src/components/upgrade-dialog.tsx`：积分不足弹窗。
- `src/lib/supabase/client.ts`：浏览器 Supabase client。
- `src/lib/supabase/server.ts`：服务端 Supabase client。
- `src/lib/auth/actions.ts`：登录、注册、退出 action。
- `src/lib/auth/get-user-profile.ts`：读取当前用户和积分。
- `src/lib/image/types.ts`：Zod schema 和类型。
- `src/lib/image/form-options.ts`：中文选项和英文 prompt 映射。
- `src/lib/image/prompt-builder.ts`：中文摘要和英文专业 prompt 组装。
- `src/lib/image/openai-image.ts`：OpenAI 图片生成封装。
- `src/lib/image/storage.ts`：图片上传 Supabase Storage。
- `src/lib/credits.ts`：积分检查和扣除。
- `src/lib/errors.ts`：稳定错误码。
- `src/test/setup.ts`：测试环境。
- `src/lib/image/*.test.ts`：prompt 和 schema 单测。
- `src/components/api-key-panel.test.tsx`：本地 Key 单测。
- `tests/e2e/core-flow.spec.ts`：核心页面冒烟测试。

---

### Task 1: Scaffold Next.js App

**Files:**
- Create: `package.json`
- Create: `next.config.ts`
- Create: `tsconfig.json`
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/globals.css`
- Create: `.env.example`
- Create: `vitest.config.ts`
- Create: `playwright.config.ts`
- Create: `src/test/setup.ts`

- [ ] **Step 1: 生成项目脚手架**

Run:

```powershell
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
```

Expected: 当前目录生成 Next.js 项目。如果询问是否覆盖 `.gitignore`，选择不覆盖，保留现有文件。

- [ ] **Step 2: 安装运行依赖**

Run:

```powershell
npm install @supabase/ssr @supabase/supabase-js openai zod lucide-react clsx tailwind-merge
```

Expected: `package.json` 和 `package-lock.json` 增加依赖。

- [ ] **Step 3: 安装测试依赖**

Run:

```powershell
npm install -D vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @vitejs/plugin-react playwright
```

Expected: 测试依赖进入 `devDependencies`。

- [ ] **Step 4: 增加脚本**

`package.json` scripts 至少包含：

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "test": "vitest run",
  "test:watch": "vitest",
  "test:e2e": "playwright test"
}
```

- [ ] **Step 5: 创建测试配置**

Create `vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    globals: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
```

Create `src/test/setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
```

Create `playwright.config.ts`:

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
});
```

- [ ] **Step 6: 创建环境变量模板**

Create `.env.example`:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Expected: 不包含 `OPENAI_API_KEY`，因为用户自己在浏览器里填写 Key。

- [ ] **Step 7: 验证脚手架**

Run:

```powershell
npm run lint
npm run test
```

Expected: lint 通过；测试在尚未添加测试文件时可以显示 no tests found，添加测试后必须通过。

- [ ] **Step 8: 提交**

Run:

```powershell
git add package.json package-lock.json next.config.ts tsconfig.json postcss.config.mjs tailwind.config.ts vitest.config.ts playwright.config.ts .env.example src
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
git commit -m "chore: scaffold next app"
```

---

### Task 2: Add Supabase Database Schema

**Files:**
- Create: `supabase/migrations/0001_initial_schema.sql`

- [ ] **Step 1: 创建数据库迁移**

Create `supabase/migrations/0001_initial_schema.sql`:

```sql
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  credits integer not null default 5 check (credits >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.generation_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  image_url text not null,
  image_path text not null,
  chinese_summary text not null,
  final_prompt text not null,
  form_values jsonb not null,
  status text not null check (status in ('success', 'failed')),
  error_message text,
  created_at timestamptz not null default now()
);

create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount integer not null,
  reason text not null check (reason in ('signup_bonus', 'image_generation', 'manual_adjustment', 'upgrade_placeholder')),
  generation_id uuid references public.generation_history(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.generation_history enable row level security;
alter table public.credit_transactions enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "history_select_own" on public.generation_history
  for select using (auth.uid() = user_id);

create policy "history_insert_own" on public.generation_history
  for insert with check (auth.uid() = user_id);

create policy "credits_select_own" on public.credit_transactions
  for select using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, credits)
  values (new.id, coalesce(new.email, ''), 5);

  insert into public.credit_transactions (user_id, amount, reason)
  values (new.id, 5, 'signup_bonus');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.deduct_credit_for_generation(target_generation_id uuid)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  current_profile public.profiles;
  target_user_id uuid;
begin
  select user_id into target_user_id
  from public.generation_history
  where id = target_generation_id;

  if target_user_id is null then
    raise exception 'generation_not_found';
  end if;

  if target_user_id <> auth.uid() then
    raise exception 'generation_forbidden';
  end if;

  select * into current_profile
  from public.profiles
  where id = auth.uid()
  for update;

  if current_profile.credits < 1 then
    raise exception 'insufficient_credits';
  end if;

  update public.profiles
  set credits = credits - 1,
      updated_at = now()
  where id = auth.uid()
  returning * into current_profile;

  insert into public.credit_transactions (user_id, amount, reason, generation_id)
  values (auth.uid(), -1, 'image_generation', target_generation_id);

  return current_profile;
end;
$$;
```

- [ ] **Step 2: 验证 SQL 文件存在**

Run:

```powershell
Test-Path supabase/migrations/0001_initial_schema.sql
```

Expected: `True`。

- [ ] **Step 3: 提交**

Run:

```powershell
git add supabase/migrations/0001_initial_schema.sql
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
git commit -m "feat: add supabase schema"
```

---

### Task 3: Add Supabase Clients and Auth Helpers

**Files:**
- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/auth/actions.ts`
- Create: `src/lib/auth/get-user-profile.ts`

- [ ] **Step 1: 创建浏览器 client**

Create `src/lib/supabase/client.ts`:

```ts
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
```

- [ ] **Step 2: 创建服务端 clients**

Create `src/lib/supabase/server.ts`:

```ts
import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    },
  );
}

export function createServiceRoleClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  );
}
```

- [ ] **Step 3: 创建登录 actions**

Create `src/lib/auth/actions.ts`:

```ts
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/login?error=invalid_credentials");
  redirect("/generate");
}

export async function signUp(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({ email, password });
  if (error) redirect("/login?error=signup_failed");
  redirect("/generate");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
```

- [ ] **Step 4: 创建用户资料读取函数**

Create `src/lib/auth/get-user-profile.ts`:

```ts
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type UserProfile = {
  id: string;
  email: string;
  credits: number;
};

export async function getUserProfile(): Promise<UserProfile> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("profiles")
    .select("id,email,credits")
    .eq("id", user.id)
    .single();

  if (error || !data) throw new Error("profile_not_found");
  return data;
}
```

- [ ] **Step 5: 验证**

Run:

```powershell
npm run build
```

Expected: 有 `.env.local` 时 build 通过；无 `.env.local` 时会提示缺少 Supabase 环境变量。

- [ ] **Step 6: 提交**

Run:

```powershell
git add src/lib/supabase src/lib/auth
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
git commit -m "feat: add supabase auth helpers"
```

---

### Task 4: Add Image Schema and Prompt Builder

**Files:**
- Create: `src/lib/image/types.ts`
- Create: `src/lib/image/form-options.ts`
- Create: `src/lib/image/prompt-builder.ts`
- Create: `src/lib/image/types.test.ts`
- Create: `src/lib/image/prompt-builder.test.ts`

- [ ] **Step 1: 写 schema 测试**

Create `src/lib/image/types.test.ts`:

```ts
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
});
```

Run:

```powershell
npm run test -- src/lib/image/types.test.ts
```

Expected: FAIL，因为 `types.ts` 还不存在。

- [ ] **Step 2: 实现 schema**

Create `src/lib/image/types.ts`:

```ts
import { z } from "zod";

export const generationFormSchema = z.object({
  imageType: z.enum(["poster", "ecommerce_main_image", "social_media", "avatar_character", "product_concept", "background", "cover"]),
  aspectRatio: z.enum(["1:1", "16:9", "9:16", "4:3", "3:4"]),
  subject: z.string().trim().min(6).max(500),
  scene: z.enum(["indoor", "outdoor", "studio", "nature", "city", "future", "festival", "solid_backdrop"]),
  composition: z.enum(["centered", "rule_of_thirds", "symmetrical", "close_up", "top_down", "low_angle", "whitespace", "wide_scene"]),
  whitespace: z.enum(["none", "top", "bottom", "left", "right", "all_sides", "large"]),
  lighting: z.enum(["natural", "soft_studio", "high_contrast", "backlight", "neon", "golden_hour", "cinematic"]),
  colorTone: z.enum(["warm", "cool", "black_gold", "high_saturation", "low_saturation", "morandi", "fresh_bright", "dark_premium"]),
  camera: z.enum(["wide_angle", "standard", "telephoto", "macro", "shallow_depth", "bird_eye", "low_angle"]),
  texture: z.enum(["glass", "metal", "wood", "fabric", "ceramic", "plastic", "leather", "matte", "glossy"]),
  primaryStyle: z.enum(["realistic_photo", "three_d_render", "illustration", "minimal", "cinematic", "guochao", "watercolor", "cyberpunk"]),
  secondaryStyles: z.array(z.enum(["realistic_photo", "three_d_render", "illustration", "minimal", "cinematic", "guochao", "watercolor", "cyberpunk"])).max(2).default([]),
  styleStrength: z.enum(["subtle", "medium", "strong"]),
  extraRequirements: z.string().trim().max(600).default(""),
});

export type GenerationFormValues = z.infer<typeof generationFormSchema>;
```

- [ ] **Step 3: 创建选项映射**

Create `src/lib/image/form-options.ts`:

```ts
export type OptionItem = { value: string; label: string; prompt: string };

export const imageTypeOptions: OptionItem[] = [
  { value: "poster", label: "海报", prompt: "a promotional poster" },
  { value: "ecommerce_main_image", label: "电商主图", prompt: "an e-commerce main product image" },
  { value: "social_media", label: "社媒配图", prompt: "a social media visual" },
  { value: "avatar_character", label: "头像/角色", prompt: "an avatar or character portrait" },
  { value: "product_concept", label: "产品概念图", prompt: "a product concept image" },
  { value: "background", label: "背景图", prompt: "a background image" },
  { value: "cover", label: "封面图", prompt: "a cover image" }
];

export const styleOptions: OptionItem[] = [
  { value: "realistic_photo", label: "写实摄影", prompt: "realistic commercial photography" },
  { value: "three_d_render", label: "3D 渲染", prompt: "high-end 3D render" },
  { value: "illustration", label: "插画", prompt: "polished digital illustration" },
  { value: "minimal", label: "极简", prompt: "minimalist visual design" },
  { value: "cinematic", label: "电影感", prompt: "cinematic visual style" },
  { value: "guochao", label: "国潮", prompt: "modern Chinese guochao-inspired design elements" },
  { value: "watercolor", label: "水彩", prompt: "delicate watercolor style" },
  { value: "cyberpunk", label: "赛博朋克", prompt: "cyberpunk neon atmosphere" }
];
```

- [ ] **Step 4: 写 prompt builder 测试**

Create `src/lib/image/prompt-builder.test.ts`:

```ts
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
    expect(result.finalPrompt).toContain("Do not add random text");
  });
});
```

Run:

```powershell
npm run test -- src/lib/image/prompt-builder.test.ts
```

Expected: FAIL，因为 `prompt-builder.ts` 还不存在。

- [ ] **Step 5: 实现 prompt builder**

Create `src/lib/image/prompt-builder.ts`:

```ts
import type { GenerationFormValues } from "./types";

export function buildImagePrompt(values: GenerationFormValues) {
  const chineseSummary = `${values.subject}；类型：${values.imageType}；比例：${values.aspectRatio}；场景：${values.scene}；构图：${values.composition}`;

  const finalPrompt = [
    `Subject: ${values.subject}`,
    `Purpose: Create a ${values.imageType.replaceAll("_", " ")} image.`,
    `Aspect Ratio: ${values.aspectRatio}.`,
    `Composition: ${values.composition}; whitespace: ${values.whitespace}.`,
    `Scene: ${values.scene}.`,
    `Style: Primary style is ${values.primaryStyle}; secondary styles are ${values.secondaryStyles.length ? values.secondaryStyles.join(", ") : "none"}; strength is ${values.styleStrength}.`,
    `Lighting: ${values.lighting}.`,
    `Color Palette: ${values.colorTone}.`,
    `Camera / View: ${values.camera}.`,
    `Texture / Material: ${values.texture}.`,
    values.extraRequirements ? `Additional Requirements: ${values.extraRequirements}` : "Additional Requirements: none.",
    "Text Safety: Do not add random text, fake logos, watermarks, signatures, or unreadable typography unless explicitly requested.",
    "Negative Guidance: Avoid low resolution, distorted anatomy, malformed objects, messy backgrounds, oversharpening, watermark-like artifacts, and incorrect text.",
  ].join("\\n");

  return { chineseSummary, finalPrompt };
}
```

- [ ] **Step 6: 验证**

Run:

```powershell
npm run test -- src/lib/image/types.test.ts src/lib/image/prompt-builder.test.ts
```

Expected: PASS。

- [ ] **Step 7: 提交**

Run:

```powershell
git add src/lib/image
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
git commit -m "feat: add image prompt builder"
```

---

### Task 5: Build Login, Homepage, and Navigation

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/page.tsx`
- Create: `src/app/login/page.tsx`
- Create: `src/components/site-header.tsx`
- Create: `src/components/credit-badge.tsx`

- [ ] **Step 1: 创建登录页**

Create `src/app/login/page.tsx` with two forms: one form calls `signIn`, one form calls `signUp`. The page copy must state: `你的 OpenAI API Key 只保存在浏览器本地，平台不保存你的 Key。`

Success sign: `/login` shows login and register forms, password input requires at least 6 characters.

- [ ] **Step 2: 创建导航**

Create `src/components/credit-badge.tsx`:

```tsx
export function CreditBadge({ credits }: { credits?: number }) {
  if (typeof credits !== "number") return null;
  return <span className="rounded-full bg-[#f3d7bd] px-3 py-1 text-sm font-semibold text-[#5b341f]">积分 {credits}</span>;
}
```

Create `src/components/site-header.tsx` with links to `/`, `/generate`, `/history`, `/login`, and a logout button for logged-in users.

- [ ] **Step 3: 创建首页**

Replace `src/app/page.tsx` with a landing page containing:

- 主标题：`不用会提示词，也能写出专业生图 brief。`
- 两个 CTA：`开始生成` links to `/generate`; `注册领 5 积分` links to `/login`。
- 一段 API Key 说明：用户自带 OpenAI API Key，平台积分只控制本网站使用额度。

- [ ] **Step 4: 验证**

Run:

```powershell
npm run build
```

Expected: PASS。

- [ ] **Step 5: 提交**

Run:

```powershell
git add src/app src/components
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
git commit -m "feat: add marketing and auth pages"
```

---

### Task 6: Build Generate Page and Local API Key Panel

**Files:**
- Create: `src/components/api-key-panel.tsx`
- Create: `src/components/api-key-panel.test.tsx`
- Create: `src/components/generation-form.tsx`
- Create: `src/app/generate/page.tsx`

- [ ] **Step 1: 写 API Key 本地存储测试**

Create `src/components/api-key-panel.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { ApiKeyPanel } from "./api-key-panel";

beforeEach(() => localStorage.clear());

describe("ApiKeyPanel", () => {
  it("saves the key only to localStorage", async () => {
    render(<ApiKeyPanel />);
    await userEvent.type(screen.getByLabelText("OpenAI API Key"), "sk-test-key");
    await userEvent.click(screen.getByRole("button", { name: "保存到本地浏览器" }));
    expect(localStorage.getItem("promptcanvas_openai_api_key")).toBe("sk-test-key");
  });
});
```

Run:

```powershell
npm run test -- src/components/api-key-panel.test.tsx
```

Expected: FAIL，因为组件还不存在。

- [ ] **Step 2: 实现 API Key 面板**

Create `src/components/api-key-panel.tsx`:

```tsx
"use client";

import { useEffect, useState } from "react";

export const OPENAI_KEY_STORAGE_KEY = "promptcanvas_openai_api_key";

export function getStoredOpenAIKey() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(OPENAI_KEY_STORAGE_KEY) ?? "";
}

export function ApiKeyPanel() {
  const [key, setKey] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => setKey(getStoredOpenAIKey()), []);

  function saveKey() {
    localStorage.setItem(OPENAI_KEY_STORAGE_KEY, key.trim());
    setSaved(true);
  }

  return (
    <section className="rounded-2xl border bg-white p-5">
      <h2 className="text-xl font-semibold">OpenAI API Key</h2>
      <p className="mt-2 text-sm text-[#6f5b4c]">Key 只保存到你的浏览器本地。生成时会临时发送到服务端调用 OpenAI，平台不长期保存。</p>
      <label className="mt-4 block text-sm font-medium" htmlFor="openai-key">OpenAI API Key</label>
      <input id="openai-key" className="mt-2 w-full rounded-xl border p-3" value={key} onChange={(event) => setKey(event.target.value)} placeholder="sk-..." type="password" />
      <button className="mt-4 rounded-xl bg-[#221a14] px-4 py-2 text-white" type="button" onClick={saveKey}>保存到本地浏览器</button>
      {saved ? <p className="mt-3 text-sm text-green-700">已保存到本地浏览器。</p> : null}
    </section>
  );
}
```

- [ ] **Step 3: 实现生图页**

Create `src/app/generate/page.tsx` that calls `getUserProfile()`, shows current credits, renders `ApiKeyPanel`, and renders `GenerationForm`.

Create `src/components/generation-form.tsx` as a client component with fields matching `generationFormSchema`. On submit, it must send:

```ts
{
  apiKey: getStoredOpenAIKey(),
  formValues
}
```

to `/api/generate-image`.

Success sign: user can fill all fields; missing local API Key shows a friendly message before POST.

- [ ] **Step 4: 验证**

Run:

```powershell
npm run test -- src/components/api-key-panel.test.tsx
npm run build
```

Expected: PASS。

- [ ] **Step 5: 提交**

Run:

```powershell
git add src/components/api-key-panel.tsx src/components/api-key-panel.test.tsx src/components/generation-form.tsx src/app/generate/page.tsx
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
git commit -m "feat: add generation workspace"
```

---

### Task 7: Add Image Generation API Route

**Files:**
- Create: `src/lib/errors.ts`
- Create: `src/lib/image/openai-image.ts`
- Create: `src/lib/image/storage.ts`
- Create: `src/lib/credits.ts`
- Create: `src/app/api/generate-image/route.ts`

- [ ] **Step 1: 创建错误码**

Create `src/lib/errors.ts`:

```ts
export const generateErrorCodes = {
  missingApiKey: "missing_api_key",
  unauthorized: "unauthorized",
  insufficientCredits: "insufficient_credits",
  invalidForm: "invalid_form",
  openaiFailed: "openai_failed",
  storageFailed: "storage_failed",
  historyFailed: "history_failed",
} as const;
```

- [ ] **Step 2: 创建 OpenAI 封装**

- [ ] **Step 2a: 校验 image 2 模型 ID**

在实现前，用用户自己的 OpenAI 账号或最新官方文档确认 image 2 的实际 API 模型 ID。

Success sign: 如果账号支持 `gpt-image-2`，继续使用下面代码；如果正式 ID 不同，只替换 `OPENAI_IMAGE_MODEL` 的值，不改其它业务逻辑。

Create `src/lib/image/openai-image.ts`:

```ts
import OpenAI from "openai";

const OPENAI_IMAGE_MODEL = "gpt-image-2";

export function mapAspectRatioToImageSize(aspectRatio: string): "1024x1024" | "1536x1024" | "1024x1536" {
  if (aspectRatio === "16:9" || aspectRatio === "4:3") return "1536x1024";
  if (aspectRatio === "9:16" || aspectRatio === "3:4") return "1024x1536";
  return "1024x1024";
}

export async function generateImageWithUserKey({ apiKey, prompt, size }: { apiKey: string; prompt: string; size: "1024x1024" | "1536x1024" | "1024x1536" }) {
  const client = new OpenAI({ apiKey });
  const result = await client.images.generate({
    model: OPENAI_IMAGE_MODEL,
    prompt,
    size,
    n: 1,
  });

  const base64 = result.data?.[0]?.b64_json;
  if (!base64) throw new Error("openai_no_image_data");
  return Buffer.from(base64, "base64");
}
```

- [ ] **Step 3: 创建图片上传和积分 helper**

Create `src/lib/image/storage.ts`:

```ts
import { createServiceRoleClient } from "@/lib/supabase/server";

export async function uploadGeneratedImage({ userId, generationId, imageBuffer }: { userId: string; generationId: string; imageBuffer: Buffer }) {
  const supabase = createServiceRoleClient();
  const imagePath = `generated/${userId}/${generationId}.png`;
  const { error } = await supabase.storage.from("generated-images").upload(imagePath, imageBuffer, {
    contentType: "image/png",
    upsert: false,
  });

  if (error) throw new Error("storage_upload_failed");
  const { data } = supabase.storage.from("generated-images").getPublicUrl(imagePath);
  return { imagePath, imageUrl: data.publicUrl };
}
```

Create `src/lib/credits.ts`:

```ts
import { createClient } from "@/lib/supabase/server";

export async function ensureHasCredits(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("credits").eq("id", userId).single();
  if (error || !data) throw new Error("profile_not_found");
  if (data.credits < 1) throw new Error("insufficient_credits");
  return data.credits;
}

export async function deductCreditForGeneration(generationId: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("deduct_credit_for_generation", { target_generation_id: generationId });
  if (error) throw new Error(error.message);
}
```

- [ ] **Step 4: 创建 API route**

Create `src/app/api/generate-image/route.ts` with this exact sequence:

1. Read current Supabase user.
2. Return `unauthorized` when missing.
3. Validate request with `z.object({ apiKey, formValues })`.
4. Check credits before calling OpenAI.
5. Build prompt with `buildImagePrompt`.
6. Call OpenAI with the user key.
7. Upload image to Supabase Storage.
8. Insert `generation_history`.
9. Call `deduct_credit_for_generation`.
10. Return `{ ok: true, imageUrl, chineseSummary, finalPrompt }`.

Success sign: no log line prints the user API Key.

- [ ] **Step 5: 验证**

Run:

```powershell
npm run build
```

Expected: PASS。

- [ ] **Step 6: 提交**

Run:

```powershell
git add src/app/api src/lib/errors.ts src/lib/image/openai-image.ts src/lib/image/storage.ts src/lib/credits.ts
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
git commit -m "feat: add image generation endpoint"
```

---

### Task 8: Add History and Upgrade Experience

**Files:**
- Create: `src/components/history-card.tsx`
- Create: `src/app/history/page.tsx`
- Create: `src/components/upgrade-dialog.tsx`
- Create: `src/app/upgrade/page.tsx`
- Modify: `src/components/generation-form.tsx`

- [ ] **Step 1: 创建历史卡片**

Create `src/components/history-card.tsx` that displays image, Chinese summary, English prompt, selected values, and created time. It must not display any OpenAI API Key field.

- [ ] **Step 2: 创建历史页**

Create `src/app/history/page.tsx` that:

- calls `getUserProfile()`;
- queries `generation_history` for only the current user;
- orders records by `created_at desc`;
- shows an empty state when no records exist.

- [ ] **Step 3: 创建积分不足弹窗**

Create `src/components/upgrade-dialog.tsx`:

```tsx
import Link from "next/link";

export function UpgradeDialog({ open }: { open: boolean }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <section className="max-w-md rounded-3xl bg-white p-6 text-[#221a14] shadow-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#9b5b35]">积分不足</p>
        <h2 className="mt-3 text-2xl font-bold">你的平台积分已用完。</h2>
        <p className="mt-3 text-sm leading-6 text-[#6f5b4c]">第一版暂不接真实支付。平台积分只控制本网站使用额度，OpenAI API 费用仍由你的 OpenAI 账号承担。</p>
        <Link className="mt-5 inline-flex rounded-full bg-[#221a14] px-5 py-3 text-white" href="/upgrade">查看升级入口</Link>
      </section>
    </div>
  );
}
```

- [ ] **Step 4: 创建升级页**

Create `src/app/upgrade/page.tsx` that explains:

- 第一版暂不接真实支付；
- 平台积分只控制本网站使用额度；
- OpenAI API 费用由用户自己的 OpenAI 账号承担。

- [ ] **Step 5: 接入错误体验**

Modify `src/components/generation-form.tsx` so API error `insufficient_credits` opens `UpgradeDialog` and does not retry automatically.

- [ ] **Step 6: 验证**

Run:

```powershell
npm run build
```

Expected: PASS。

- [ ] **Step 7: 提交**

Run:

```powershell
git add src/app/history src/app/upgrade src/components/history-card.tsx src/components/upgrade-dialog.tsx src/components/generation-form.tsx
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
git commit -m "feat: add history and upgrade experience"
```

---

### Task 9: Add E2E Smoke Tests

**Files:**
- Create: `tests/e2e/core-flow.spec.ts`

- [ ] **Step 1: 创建冒烟测试**

Create `tests/e2e/core-flow.spec.ts`:

```ts
import { expect, test } from "@playwright/test";

test("homepage links to generate and login", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /不用会提示词/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "开始生成" })).toHaveAttribute("href", "/generate");
  await expect(page.getByRole("link", { name: "注册领 5 积分" })).toHaveAttribute("href", "/login");
});

test("upgrade page explains there is no real payment", async ({ page }) => {
  await page.goto("/upgrade");
  await expect(page.getByText("第一版暂不接真实支付", { exact: false })).toBeVisible();
});
```

- [ ] **Step 2: 安装 Playwright 浏览器**

Run:

```powershell
npx playwright install chromium
```

Expected: Chromium installed。

- [ ] **Step 3: 运行测试**

Run:

```powershell
npm run test:e2e
```

Expected: PASS。

- [ ] **Step 4: 提交**

Run:

```powershell
git add tests/e2e/core-flow.spec.ts playwright.config.ts
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
git commit -m "test: add core smoke tests"
```

---

### Task 10: Configure Supabase

**Files:**
- Create locally only: `.env.local`
- Apply manually: `supabase/migrations/0001_initial_schema.sql`

- [ ] **Step 1: 创建 Supabase 项目**

在用户自己的 Supabase 账号里创建项目。风险：这会使用外部账号，并可能产生 Supabase 用量。

Create local `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Success sign: `.env.local` 被 `.gitignore` 忽略。

- [ ] **Step 2: 关闭邮箱验证**

在 Supabase Auth 设置里关闭邮箱确认。

Success sign: 新用户注册后可以直接登录。

- [ ] **Step 3: 应用 SQL**

在 Supabase SQL editor 运行 `supabase/migrations/0001_initial_schema.sql`。

Success sign: `profiles`、`generation_history`、`credit_transactions` 三张表存在，RLS 已开启。

- [ ] **Step 4: 创建 Storage bucket**

创建 bucket：

```text
generated-images
```

第一版设为 public bucket，数据库历史仍通过 RLS 只给本人看。

Success sign: service role 可以上传 `generated/{userId}/{generationId}.png` 并获得 public URL。

- [ ] **Step 5: 本地验证注册积分**

Run:

```powershell
npm run dev
```

Success sign: 注册新用户后，`profiles.credits` 等于 `5`，`credit_transactions` 出现 `signup_bonus`。

---

### Task 11: Manual OpenAI Generation Verification

**Files:**
- No committed file changes expected

- [ ] **Step 1: 准备测试 API Key**

使用用户自己的 OpenAI API Key。风险：生成图片可能消耗用户 OpenAI 账号额度或产生费用。

- [ ] **Step 2: 生成一张测试图**

在 `/generate` 填写：

```text
图片类型：电商主图
比例：1:1
主体：一瓶高端白茶护肤精华，透明玻璃瓶，银色瓶盖
场景：工作室
构图：居中构图
留白：右侧留白
光线：柔和棚灯
色调：暖色
镜头语言：标准镜头
材质质感：玻璃
主风格：写实摄影
辅助风格：极简、电影感
风格强度：中等
补充要求：适合电商详情页首屏展示
```

Success sign: 页面显示一张图片，历史新增一条记录，积分从 `5` 变成 `4`。

- [ ] **Step 3: 验证 Key 没有持久化**

检查 Supabase 表和历史页面。

Success sign: 没有任何表包含 OpenAI API Key；历史只展示中文摘要和英文 prompt。

- [ ] **Step 4: 验证积分不足**

把测试用户 `profiles.credits` 手动设为 `0` 后再次生成。

Success sign: 页面显示升级弹窗，服务端不调用 OpenAI。

---

### Task 12: Production Build and Vercel Deployment

**Files:**
- No committed file changes expected unless deployment reveals code fixes

- [ ] **Step 1: 最终本地检查**

Run:

```powershell
npm run lint
npm run test
npm run build
```

Expected: 全部 PASS。

- [ ] **Step 2: 创建 Vercel 项目**

连接当前 Git 仓库到 Vercel。风险：Vercel 会访问仓库并执行构建。

- [ ] **Step 3: 配置 Vercel 环境变量**

在 Vercel 项目里配置：

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=https://your-vercel-domain.vercel.app
```

不配置用户 OpenAI API Key。

- [ ] **Step 4: 部署验证**

Success signs:

- 首页能打开。
- 用户能注册登录。
- 登录后 `/generate` 能打开。
- 用户填写自己的 OpenAI API Key 后能生成图片。
- 生成成功后积分减少 1。
- `/history` 只显示当前用户历史。

---

## Self-Review

- Spec coverage: 覆盖首页、生图页、登录、历史、积分、升级入口、用户自带 OpenAI API Key、Supabase Storage、部署。
- Scope control: 不包含真实支付、邮件、后台、复杂 SEO、图片编辑、参考图上传、多模型切换。
- Security coverage: API Key 不入库、不进日志、不进 Cookie、不进 Vercel 环境变量、不进 Git。
- Verification coverage: 包含单测、组件测试、E2E 冒烟测试、本地 Supabase 验证、OpenAI 手动验证、Vercel 生产验证。
