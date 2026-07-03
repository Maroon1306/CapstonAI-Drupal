import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { SyncPhase } from "@capston/types";
import { useInitialSync } from "../hooks/use-initial-sync";

async function flushTimers(ms: number, step = 400) {
  const iterations = Math.ceil(ms / step);
  for (let i = 0; i < iterations; i++) {
    await act(async () => {
      vi.advanceTimersByTime(step);
    });
  }
}

describe("useInitialSync", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(Storage.prototype, "getItem").mockReturnValue(null);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("has correct initial state with synced false", () => {
    const { result } = renderHook(() => useInitialSync());

    expect(result.current.synced).toBe(false);
    expect(result.current.progress.phase).toBe(SyncPhase.Checking);
    expect(result.current.progress.overallProgress).toBe(0);
  });

  it("progresses through all sync phases to completion", async () => {
    const { result } = renderHook(() => useInitialSync());

    let syncPromise: Promise<void>;
    act(() => {
      syncPromise = result.current.startSync();
    });

    // Checking phase: 500ms delay
    await flushTimers(600);
    expect(result.current.progress.phase).toBe(SyncPhase.SyncingMeta);

    // SyncingMeta: 5 batches x 400ms = 2000ms
    await flushTimers(2400);
    expect(result.current.progress.phase).toBe(SyncPhase.SyncingImages);

    // SyncingImages: 3 batches x 600ms = 1800ms
    await flushTimers(2400);

    await act(async () => {
      await syncPromise!;
    });

    expect(result.current.progress.phase).toBe(SyncPhase.Done);
    expect(result.current.progress.overallProgress).toBe(100);
    expect(result.current.synced).toBe(true);
    expect(Storage.prototype.setItem).toHaveBeenCalledWith("capston_synced", "true");
  });
});
