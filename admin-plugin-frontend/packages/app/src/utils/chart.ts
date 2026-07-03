import type { CustomerProps } from 'src/sections/overview/active-plugins';

import dayjs from 'dayjs';
import weekOfYear from 'dayjs/plugin/weekOfYear';

dayjs.extend(weekOfYear);

export const groupByDate = (plugins: CustomerProps[], interval = 'day') => {
  const grouped: any = {};

  plugins.forEach((plugin) => {
    let key;
    const week = dayjs(plugin.createdAt).week();
    const year = dayjs(plugin.createdAt).year();

    switch (interval) {
      case 'day':
        key = dayjs(plugin.createdAt).format('YYYY-MM-DD');
        break;
      case 'week':
        key = `${year}-W${String(week).padStart(2, '0')}`;
        break;
      case 'month':
        key = dayjs(plugin.createdAt).format('YYYY-MM');
        break;
      case 'year':
        key = dayjs(plugin.createdAt).format('YYYY');
        break;
      default:
        key = plugin.createdAt;
    }

    grouped[key] = (grouped[key] || 0) + 1;
  });

  const labels = Object.keys(grouped).sort();
  const values = labels.map((label) => grouped[label]);

  return { labels, values };
};
