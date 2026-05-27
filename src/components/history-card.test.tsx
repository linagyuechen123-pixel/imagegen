import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HistoryCard } from "./history-card";

describe("HistoryCard", () => {
  it("shows image, Chinese summary, and English prompt", () => {
    render(
      <HistoryCard
        item={{
          id: "gen-1",
          image_url: "https://example.com/image.png",
          chinese_summary: "高端白茶护肤精华",
          final_prompt: "Subject: premium serum",
          form_values: { imageType: "ecommerce_main_image" },
          created_at: "2026-05-28T00:00:00.000Z",
        }}
      />,
    );

    expect(screen.getByAltText("高端白茶护肤精华")).toHaveAttribute("src", "https://example.com/image.png");
    expect(screen.getByText("高端白茶护肤精华")).toBeInTheDocument();
    expect(screen.getByText(/Subject: premium serum/)).toBeInTheDocument();
  });
});
