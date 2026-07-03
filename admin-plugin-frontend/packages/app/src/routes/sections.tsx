import type { RouteObject } from 'react-router';

import { lazy, Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { varAlpha } from 'minimal-shared/utils';

import Box from '@mui/material/Box';
import LinearProgress, { linearProgressClasses } from '@mui/material/LinearProgress';

import { AuthLayout } from 'src/layouts/auth';
import { DashboardLayout } from 'src/layouts/dashboard';

import { PrivateRoute } from './components/private-routes';

// ----------------------------------------------------------------------

export const DashboardPage = lazy(() => import('src/pages/dashboard'));
export const PluginPage = lazy(() => import('src/pages/plugin'));
export const MetaTitlePage = lazy(() => import('src/pages/meta-title'));
export const MetaDescriptionPage = lazy(() => import('src/pages/meta-description'));
export const MetaKeywordPage = lazy(() => import('src/pages/meta-keyword'));
export const AltImagePage = lazy(() => import('src/pages/alt-image'));
export const ConversionImagePage = lazy(() => import('src/pages/image-webp'));
export const OfferPage = lazy(() => import('src/pages/offers-products'));
export const SignInPage = lazy(() => import('src/pages/sign-in'));
export const Page404 = lazy(() => import('src/pages/page-not-found'));
export const TokensPage = lazy(() => import('src/pages/tokens'));

const renderFallback = () => (
  <Box
    sx={{
      display: 'flex',
      flex: '1 1 auto',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <LinearProgress
      sx={{
        width: 1,
        maxWidth: 320,
        bgcolor: (theme) => varAlpha(theme.vars.palette.text.primaryChannel, 0.16),
        [`& .${linearProgressClasses.bar}`]: { bgcolor: 'text.primary' },
      }}
    />
  </Box>
);

export const routesSection: RouteObject[] = [
  {
    element: (
      <PrivateRoute>
        <DashboardLayout>
          <Suspense fallback={renderFallback()}>
            <Outlet />
          </Suspense>
        </DashboardLayout>
      </PrivateRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'plugin', element: <PluginPage /> },
      { path: 'plugin/actives', element: <PluginPage /> },
      { path: 'plugin/inactives', element: <PluginPage /> },
      { path: 'plugin/installed', element: <PluginPage /> },
      { path: 'meta-title', element: <MetaTitlePage /> },
      { path: 'meta-description', element: <MetaDescriptionPage /> },
      { path: 'meta-keyword', element: <MetaKeywordPage /> },
      { path: 'alternative-image', element: <AltImagePage /> },
      { path: 'image-webp', element: <ConversionImagePage /> },
      { path: 'offers-products', element: <OfferPage /> },
      { path: 'tokens', element: <TokensPage /> },
    ],
  },
  {
    path: 'sign-in',
    element: (
      <AuthLayout>
        <SignInPage />
      </AuthLayout>
    ),
  },
  {
    path: '404',
    element: <Page404 />,
  },
  { path: '*', element: <Page404 /> },
];
