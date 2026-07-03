import { useLocation } from 'react-router-dom';

import { DashboardContent } from 'src/layouts/dashboard';

import ActivePluginView from './active-plugins';
import InactivePluginsView from './inactive-plugins';
import InstalledPluginsView from './installed-plugins';

// ----------------------------------------------------------------------

export type CustomerProps = {
  id: string;
  status: string;
  website: string;
  siteDescription: string | null;
  isFreemium: boolean;
  createdAt: string;
  updatedAt: string;
};

const DetailsPluginView = () => {
  const location = useLocation();
  const pathParts = location.pathname.split('/').filter(Boolean); // enlève les vides
  const lastSlug = pathParts[pathParts.length - 1];

  return (
    <DashboardContent maxWidth="xl">
      {(lastSlug === 'actives' || lastSlug === 'plugin') && <ActivePluginView />}

      {(lastSlug === 'inactives' || lastSlug === 'plugin') && <InactivePluginsView />}

      {(lastSlug === 'installed' || lastSlug === 'plugin') && <InstalledPluginsView />}
    </DashboardContent>
  );
}

export default DetailsPluginView;