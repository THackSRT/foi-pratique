import { Navigate, useLocation } from 'react-router-dom';

/** Ancienne adresse → nouvelle adresse, en gardant les paramètres (?cat=…&id=…). */
export function Redirect({ to }: { to: string }) {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: to, search, hash }} replace />;
}
