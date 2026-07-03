import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { useActivation } from "../hooks/use-activation";

describe("useActivation", () => {
  it("has correct initial state", () => {
    const { result } = renderHook(() => useActivation());

    expect(result.current.activated).toBe(false);
    expect(result.current.licenseKey).toBe("");
    expect(result.current.error).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it("sets error when activating with empty key", async () => {
    const { result } = renderHook(() => useActivation());

    await act(async () => {
      await result.current.activate("");
    });

    expect(result.current.error).toBe("Please enter a license key");
    expect(result.current.activated).toBe(false);
  });

  it("activates with a valid key after timer delay", async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useActivation());

    let activatePromise: Promise<void>;
    act(() => {
      activatePromise = result.current.activate("VALID-KEY-123");
    });

    expect(result.current.loading).toBe(true);

    await act(async () => {
      vi.advanceTimersByTime(600);
    });

    await act(async () => {
      await activatePromise!;
    });

    expect(result.current.activated).toBe(true);
    expect(result.current.licenseKey).toBe("VALID-KEY-123");
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();

    vi.useRealTimers();
  });
});
