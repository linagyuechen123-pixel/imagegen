import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { ApiKeyPanel } from "./api-key-panel";

beforeEach(() => window.localStorage.clear());

describe("ApiKeyPanel", () => {
  it("saves the key only to localStorage", async () => {
    render(<ApiKeyPanel />);
    await userEvent.type(screen.getByLabelText("OpenAI API Key"), "sk-test-key");
    await userEvent.click(screen.getByRole("button", { name: "保存到本地浏览器" }));
    expect(window.localStorage.getItem("promptcanvas_openai_api_key")).toBe("sk-test-key");
  });
});
