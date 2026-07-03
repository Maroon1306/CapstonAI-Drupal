import type { JSX } from 'react';

import { Navigate, useLocation } from 'react-router-dom';

import { useAuth } from 'src/services/auth';

type PrivateRouteProps = {
  children: JSX.Element;
};

export function PrivateRoute({ children }: PrivateRouteProps) {
  const auth = useAuth(); // Ex : user ou isAuthenticated
  const location = useLocation();

  if (!auth) {
    // Redirige vers /sign-in et conserve l'emplacement initial
    return <Navigate to="/sign-in" state={{ from: location }} replace />;
  }

  return children;
}
