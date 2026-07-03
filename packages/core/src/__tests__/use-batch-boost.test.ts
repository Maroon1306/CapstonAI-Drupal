import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { BatchStatus } from "@capston/types";
import { useBatchBoost } from "../hooks/use-batch-boost";

async function flushTimers(ms: number, step = 500) {
  const iterations = Math.ceil(ms / step);
  for (let i = 0; i < iterations; i++) {
    await act(async () => {
      vi.advanceTimersByTime(step);
    });
  }
}

describe("useBatchBoost", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("has correct initial state", () => {
    const { result } = renderHook(() => useBatchBoost());

    expect(result.current.progress.status).toBe(BatchStatus.Idle);
    expect(result.current.progress.overallProgress).toBe(0);
  });

  it("transitions to running after start", async () => {
    const { result } = renderHook(() => useBatchBoost());

    let startPromise: Promise<void>;
    act(() => {
      startPromise = result.current.start();
    });

    await flushTimers(500);

    expect(result.current.progress.status).toBe(BatchStatus.Running);

    // Flush remaining timers to complete
    await flushTimers(7500);
    await act(async () => {
      await startPromise!;
    });
  });

  it("completes with status done and 100% progress after all batches", async () => {
    const { result } = renderHook(() => useBatchBoost());

    let startPromise: Promise<void>;
    act(() => {
      startPromise = result.current.start();
    });

    // 5 steps x 3 batches x 500ms = 7500ms, flush in increments
    await flushTimers(8000);

    await act(async () => {
      await startPromise!;
    });

    expect(result.current.progress.status).toBe(BatchStatus.Done);
    expect(result.current.progress.overallProgress).toBe(100);
  });

  it("reset returns to idle state", async () => {
    const { result } = renderHook(() => useBatchBoost());

    let startPromise: Promise<void>;
    act(() => {
      startPromise = result.current.start();
    });

    await flushTimers(8000);

    await act(async () => {
      await startPromise!;
    });

    act(() => {
      result.current.reset();
    });

    expect(result.current.progress.status).toBe(BatchStatus.Idle);
    expect(result.current.progress.overallProgress).toBe(0);
  });
});
