import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { GenerationForm } from "./generation-form";

beforeEach(() => window.localStorage.clear());

describe("GenerationForm", () => {
  it("asks for a local OpenAI API key before submitting", async () => {
    render(<GenerationForm credits={5} />);
    await userEvent.click(screen.getByRole("button", { name: "生成图片" }));
    expect(screen.getByText(/请先填写并保存 OpenAI API Key/)).toBeInTheDocument();
  });
});
