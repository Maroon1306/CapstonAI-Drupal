import dayjs from 'dayjs';
import Chart from 'react-apexcharts';
import React, { useState } from 'react';
import weekOfYear from 'dayjs/plugin/weekOfYear';

dayjs.extend(weekOfYear);

import { groupByDate } from 'src/utils/chart';

import type { CustomerProps } from './active-plugins';

type ChartType =
  | "area" | "line" | "bar" | "pie" | "donut" | "radialBar"
  | "scatter" | "bubble" | "heatmap" | "candlestick" | "boxPlot"
  | "radar" | "polarArea" | "rangeBar" | "rangeArea" | "treemap";

const PluginInstallChart = ({ plugins }: { plugins: CustomerProps[] }) => {
  const [interval, setInterval] = useState('month');
  const [chartType, setChartType] = useState<ChartType>('line'); // 'bar' or 'line'

  const { labels, values } = groupByDate(plugins, interval);

  const options: ApexCharts.ApexOptions = {
    chart: {
      id: 'plugin-install-chart',
      zoom: { enabled: true }
    },
    xaxis: {
      categories: labels,
      title: { text: 'Date' }
    },
    yaxis: {
      title: { text: 'Count of installations' },
      min: 0,
    },
    dataLabels: {
      enabled: false
    },
    stroke: {
      curve: 'smooth'
    },
    title: {
      text: `Installations per ${interval}`,
      align: 'center'
    }
  };

  const series = [
    {
      name: 'Installations',
      data: values
    }
  ];

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <label>
          Interval :
          <select value={interval} onChange={(e) => setInterval(e.target.value)} style={{ marginLeft: 10 }}>
            <option value="day">Daily</option>
            <option value="week">weekly</option>
            <option value="month">Monthly</option>
            <option value="year">Annual</option>
          </select>
        </label>

        <label>
          Chart type :
          <select value={chartType} onChange={(e) => setChartType(e.target.value  as ChartType)} style={{ marginLeft: 10 }}>
            <option value="line">Line</option>
            <option value="bar">Bar</option>
          </select>
        </label>
      </div>

      <Chart options={options} series={series} type={chartType} height={400} width={800} />
    </div>
  );
};

export default PluginInstallChart;
