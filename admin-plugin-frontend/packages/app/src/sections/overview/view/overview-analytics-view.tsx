import { useState, useEffect } from 'react';

import Grid from '@mui/material/Grid';
import { Card, CardHeader } from '@mui/material';

import { DashboardContent } from 'src/layouts/dashboard';

import api from '../../../services/api';
import PluginInstallChart from '../plugin-install-chart';
import { AnalyticsWidgetSummary } from '../analytics-widget-summary';

// ----------------------------------------------------------------------

const OverviewAnalyticsView = () => {
  const [countCustomers, setCountCustomers] = useState<any>({activeCustomers: 0, inactiveCustomers: 0, uninstalledCustomers: 0});

  const [boosted, setBoosted] = useState<any>({metaTitle: 0, metaDescription: 0, metaKeyword: 0, altImages: 0});

  const [allCustomers, setAllCustomers] = useState<any>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get('/customer/count');
        setCountCustomers(response.data);

        const boostResponse = await api.get('/scraper/count');
        setBoosted(boostResponse.data.data);

        const customers = await api.get('/customer/all');
        setAllCustomers(customers.data);
        
      } catch (error) {
        console.error('Erreur lors de la récupération des données', error);
      }
    };
  
    fetchData();
    
  }, []);

  return (
    <DashboardContent maxWidth="xl">

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <AnalyticsWidgetSummary
            href="/plugin/actives"
            title="Active plugins"
            percent={2.6}
            total={countCustomers.activeCustomers}
            icon={<img alt="Active plugins" src="/assets/icons/glass/ic-glass-active.svg" />}
            chart={{
              categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
              series: [22, 8, 35, 50, 82, 84, 77, 12],
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <AnalyticsWidgetSummary
            href="/plugin/inactives"
            title="Inactive plugins"
            percent={-0.1}
            total={countCustomers.inactiveCustomers}
            color="secondary"
            icon={<img alt="Inactive plugins" src="/assets/icons/glass/ic-glass-inactive.svg" />}
            chart={{
              categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
              series: [56, 47, 40, 62, 73, 30, 23, 54],
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <AnalyticsWidgetSummary
            href="/plugin/installed"
            title="Installed plugins"
            percent={2.8}
            total={countCustomers.activeCustomers + countCustomers.inactiveCustomers + countCustomers.uninstalledCustomers}
            color="warning"
            icon={<img alt="Uninstalled plugins" src="/assets/icons/glass/ic-glass-install.svg" />}
            chart={{
              categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
              series: [40, 70, 50, 28, 70, 75, 7, 64],
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <AnalyticsWidgetSummary
            href="/meta-title"
            title="Meta title boosted"
            percent={2.6}
            total={boosted.metaTitle}
            icon={<img alt="Active plugins" src="/assets/icons/glass/ic-glass-title.svg" />}
            chart={{
              categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
              series: [22, 8, 35, 50, 82, 84, 77, 12],
            }}
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <AnalyticsWidgetSummary
            href="/meta-description"
            title="Meta description boosted"
            percent={-0.1}
            total={boosted.metaDescription}
            color="secondary"
            icon={<img alt="Inactive plugins" src="/assets/icons/glass/ic-glass-description.svg" />}
            chart={{
              categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
              series: [56, 47, 40, 62, 73, 30, 23, 54],
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <AnalyticsWidgetSummary
            href="/meta-keyword"
            title="Meta keyword boosted"
            percent={2.8}
            total={boosted.metaKeyword}
            color="warning"
            icon={<img alt="Uninstalled plugins" src="/assets/icons/glass/ic-glass-keyword.svg" />}
            chart={{
              categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
              series: [40, 70, 50, 28, 70, 75, 7, 64],
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <AnalyticsWidgetSummary
            href="alternative-image"
            title="Alternative image boosted"
            percent={3.6}
            total={boosted.altImages}
            color="error"
            icon={<img alt="Installed plugins" src="/assets/icons/glass/ic-glass-alt-image.svg" />}
            chart={{
              categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
              series: [56, 30, 23, 54, 47, 40, 62, 73],
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <AnalyticsWidgetSummary
            href="image-webp"
            title="Converting images to webp"
            percent={3.6}
            total={boosted.altImages}
            color="error"
            icon={<img alt="Installed plugins" src="/assets/icons/glass/ic-glass-alt-image.svg" />}
            chart={{
              categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
              series: [56, 30, 23, 54, 47, 40, 62, 73],
            }}
          />
        </Grid>
      </Grid>

      <Grid size={{ xs: 12, md: 6, lg: 4 }} sx={{ mt: 4 }}>
        <Card >
          <CardHeader title="Installation statistics"  />
          <PluginInstallChart plugins={allCustomers} />
        </Card>
      </Grid>

    </DashboardContent>
  );
}

export default OverviewAnalyticsView;
