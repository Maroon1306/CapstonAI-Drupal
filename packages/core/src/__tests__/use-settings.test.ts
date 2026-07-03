import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { useSettings } from "../hooks/use-settings";

describe("useSettings", () => {
  it("has correct initial state with all boost enabled and no auto-apply", () => {
    const { result } = renderHook(() => useSettings());

    expect(result.current.boostEnabled).toEqual({
      titles: true,
      descriptions: true,
      keywords: true,
      alt: true,
      webp: true,
    });

    expect(result.current.autoApply).toEqual({
      titles: false,
      descriptions: false,
      keywords: false,
      alt: false,
      webp: false,
    });
  });

  it("toggleBoost toggles a single boost feature", () => {
    const { result } = renderHook(() => useSettings());

    act(() => {
      result.current.toggleBoost("titles");
    });

    expect(result.current.boostEnabled.titles).toBe(false);
    expect(result.current.boostEnabled.descriptions).toBe(true);
  });

  it("toggleAllBoost(false) disables all boost features", () => {
    const { result } = renderHook(() => useSettings());

    act(() => {
      result.current.toggleAllBoost(false);
    });

    expect(result.current.boostEnabled).toEqual({
      titles: false,
      descriptions: false,
      keywords: false,
      alt: false,
      webp: false,
    });
  });

  it("toggleAllBoost(true) enables all boost features", () => {
    const { result } = renderHook(() => useSettings());

    act(() => {
      result.current.toggleAllBoost(false);
    });

    act(() => {
      result.current.toggleAllBoost(true);
    });

    expect(result.current.boostEnabled).toEqual({
      titles: true,
      descriptions: true,
      keywords: true,
      alt: true,
      webp: true,
    });
  });

  it("toggleAutoApply toggles a single auto-apply feature", () => {
    const { result } = renderHook(() => useSettings());

    act(() => {
      result.current.toggleAutoApply("descriptions");
    });

    expect(result.current.autoApply.descriptions).toBe(true);
  });

  it("save sets saving to true then false after timer", async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useSettings());

    let savePromise: Promise<void>;
    act(() => {
      savePromise = result.current.save();
    });

    expect(result.current.saving).toBe(true);

    await act(async () => {
      vi.advanceTimersByTime(400);
    });

    await act(async () => {
      await savePromise!;
    });

    expect(result.current.saving).toBe(false);

    vi.useRealTimers();
  });
});
