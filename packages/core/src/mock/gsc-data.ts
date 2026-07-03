import type { GscDataPoint } from "@capston/types";

function generateMockData(days: number): GscDataPoint[] {
  const data: GscDataPoint[] = [];
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);

    data.push({
      date: date.toISOString().split("T")[0],
      clicks: Math.floor(Math.random() * 200 + 50),
      impressions: Math.floor(Math.random() * 5000 + 1000),
      ctr: Math.round((Math.random() * 8 + 1) * 100) / 100,
      position: Math.round((Math.random() * 20 + 5) * 10) / 10,
    });
  }

  return data;
}

export const mockGscData: GscDataPoint[] = generateMockData(30);
