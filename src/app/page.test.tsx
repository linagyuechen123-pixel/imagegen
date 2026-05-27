import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "./page";

describe("HomePage", () => {
  it("introduces the product and links to generate and login", () => {
    render(<HomePage />);
    expect(screen.getByRole("heading", { name: /不用会提示词/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "开始生成" })).toHaveAttribute("href", "/generate");
    expect(screen.getByRole("link", { name: "注册领 5 积分" })).toHaveAttribute("href", "/login");
  });
});
