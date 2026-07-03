import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { CockpitTab, CockpitFilter, BoostStatus } from "@capston/types";
import { useCockpit } from "../hooks/use-cockpit";

describe("useCockpit", () => {
  it("loads mock data for titles tab", async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useCockpit(CockpitTab.Titles));

    expect(result.current.loading).toBe(true);

    await act(async () => {
      vi.advanceTimersByTime(400);
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.items.length).toBeGreaterThan(0);

    vi.useRealTimers();
  });

  it("filters items by Applied status", async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useCockpit(CockpitTab.Titles));

    await act(async () => {
      vi.advanceTimersByTime(400);
    });

    act(() => {
      result.current.setFilter(CockpitFilter.Applied);
    });

    expect(result.current.items.length).toBeGreaterThan(0);
    expect(result.current.items.every((item) => item.status === BoostStatus.Applied)).toBe(true);

    vi.useRealTimers();
  });

  it("toggleSelect adds an id to selectedIds", async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useCockpit(CockpitTab.Titles));

    await act(async () => {
      vi.advanceTimersByTime(400);
    });

    act(() => {
      result.current.toggleSelect("ct1");
    });

    expect(result.current.selectedIds.has("ct1")).toBe(true);

    vi.useRealTimers();
  });

  it("toggleSelectAll selects all items", async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useCockpit(CockpitTab.Titles));

    await act(async () => {
      vi.advanceTimersByTime(400);
    });

    act(() => {
      result.current.toggleSelectAll();
    });

    expect(result.current.selectedIds.size).toBe(result.current.items.length);

    vi.useRealTimers();
  });

  it("actions.generate changes item status to Boosted", async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useCockpit(CockpitTab.Titles));

    await act(async () => {
      vi.advanceTimersByTime(400);
    });

    act(() => {
      result.current.actions.generate("ct3");
    });

    // ct3 was NotBoosted, filter to All to see all items
    act(() => {
      result.current.setFilter(CockpitFilter.All);
    });

    const item = result.current.items.find((i) => i.id === "ct3");
    expect(item?.status).toBe(BoostStatus.Boosted);

    vi.useRealTimers();
  });

  it("actions.apply changes item status to Applied", async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useCockpit(CockpitTab.Titles));

    await act(async () => {
      vi.advanceTimersByTime(400);
    });

    act(() => {
      result.current.actions.apply("ct2");
    });

    const item = result.current.items.find((i) => i.id === "ct2");
    expect(item?.status).toBe(BoostStatus.Applied);

    vi.useRealTimers();
  });
});
