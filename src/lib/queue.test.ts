import { describe, expect, it } from "vitest";
import { formatTnd, nextStatus, statusClass } from "@/lib/queue";

describe("queue status flow", () => {
  it("moves a ticket through the kitchen in order", () => {
    expect(nextStatus("waiting")).toBe("preparing");
    expect(nextStatus("preparing")).toBe("ready");
    expect(nextStatus("ready")).toBe("picked_up");
  });

  it("does not advance terminal states", () => {
    expect(nextStatus("picked_up")).toBeNull();
    expect(nextStatus("cancelled")).toBeNull();
  });

  it("produces stable status classes and millime formatting", () => {
    expect(statusClass("ready")).toBe("status-ready");
    expect(formatTnd(7)).toBe("7.000 TND");
  });
});
