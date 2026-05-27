import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import UpgradePage from "./page";

describe("UpgradePage", () => {
  it("explains the MVP has no real payment", () => {
    render(<UpgradePage />);
    expect(screen.getByRole("heading", { name: /更多平台积分即将开放/ })).toBeInTheDocument();
    expect(screen.getByText(/第一版暂不接真实支付/)).toBeInTheDocument();
  });
});
