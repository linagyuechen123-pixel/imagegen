"use client";

import { useState } from "react";

export const OPENAI_KEY_STORAGE_KEY = "promptcanvas_openai_api_key";

export function getStoredOpenAIKey() {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(OPENAI_KEY_STORAGE_KEY) ?? "";
}

export function ApiKeyPanel() {
  const [key, setKey] = useState(() => getStoredOpenAIKey());
  const [saved, setSaved] = useState(false);

  function saveKey() {
    window.localStorage.setItem(OPENAI_KEY_STORAGE_KEY, key.trim());
    setSaved(true);
  }

  function clearKey() {
    window.localStorage.removeItem(OPENAI_KEY_STORAGE_KEY);
    setKey("");
    setSaved(false);
  }

  return (
    <section className="rounded-2xl border border-[#ead8c7] bg-[#fffaf3]/90 p-5 shadow-sm">
      <h2 className="text-xl font-bold">OpenAI API Key</h2>
      <p className="mt-2 text-sm leading-6 text-[#6f5b4c]">
        Key 只保存到你的浏览器本地。生成时会临时发送到服务端调用 OpenAI，平台不长期保存。
      </p>
      <label className="mt-4 block text-sm font-semibold" htmlFor="openai-key">
        OpenAI API Key
      </label>
      <input
        id="openai-key"
        className="mt-2 w-full rounded-xl border border-[#ead8c7] bg-white p-3 outline-none focus:border-[#c56b3c]"
        value={key}
        onChange={(event) => setKey(event.target.value)}
        placeholder="sk-..."
        type="password"
      />
      <div className="mt-4 flex flex-wrap gap-3">
        <button className="rounded-xl bg-[#221a14] px-4 py-2 font-bold text-white" type="button" onClick={saveKey}>
          保存到本地浏览器
        </button>
        <button className="rounded-xl border border-[#ead8c7] px-4 py-2 font-bold" type="button" onClick={clearKey}>
          清除
        </button>
      </div>
      {saved ? <p className="mt-3 text-sm text-green-700">已保存到本地浏览器。</p> : null}
    </section>
  );
}


