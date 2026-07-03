import { useState, useEffect, useMemo } from "react";
import type { GscDataPoint, GscFilter } from "@capston/types";
import { GscGranularity, GscMetric } from "@capston/types";
import { mockGscData } from "../mock/gsc-data";
import { useApiClient } from "../api/context";

const INITIAL_FILTER: GscFilter = {
  granularity: GscGranularity.Day,
  startDate: "",
  endDate: "",
  metric: GscMetric.Clicks,
};

function aggregateByWeek(data: GscDataPoint[]): GscDataPoint[] {
  const weeks: GscDataPoint[] = [];
  for (let i = 0; i < data.length; i += 7) {
    const chunk = data.slice(i, i + 7);
    weeks.push({
      date: chunk[0].date,
      clicks: chunk.reduce((s, d) => s + d.clicks, 0),
      impressions: chunk.reduce((s, d) => s + d.impressions, 0),
      ctr: Math.round((chunk.reduce((s, d) => s + d.ctr, 0) / chunk.length) * 100) / 100,
      position: Math.round((chunk.reduce((s, d) => s + d.position, 0) / chunk.length) * 10) / 10,
    });
  }
  return weeks;
}

function aggregateByMonth(data: GscDataPoint[]): GscDataPoint[] {
  if (data.length === 0) return [];
  return [{
    date: data[0].date,
    clicks: data.reduce((s, d) => s + d.clicks, 0),
    impressions: data.reduce((s, d) => s + d.impressions, 0),
    ctr: Math.round((data.reduce((s, d) => s + d.ctr, 0) / data.length) * 100) / 100,
    position: Math.round((data.reduce((s, d) => s + d.position, 0) / data.length) * 10) / 10,
  }];
}

export function useGscData() {
  const [data, setData] = useState<GscDataPoint[]>([]);
  const [filter, setFilter] = useState<GscFilter>(INITIAL_FILTER);
  const [loading, setLoading] = useState(true);
  const client = useApiClient();

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setData(mockGscData);
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  const filteredData = useMemo(() => {
    let result = data;

    if (filter.startDate) {
      result = result.filter((d) => d.date >= filter.startDate);
    }
    if (filter.endDate) {
      result = result.filter((d) => d.date <= filter.endDate);
    }

    switch (filter.granularity) {
      case GscGranularity.Week:
        return aggregateByWeek(result);
      case GscGranularity.Month:
        return aggregateByMonth(result);
      default:
        return result;
    }
  }, [data, filter]);

  return { data: filteredData, filter, setFilter, loading };
}
