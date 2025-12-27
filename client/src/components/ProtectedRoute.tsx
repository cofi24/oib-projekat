import { Navigate } from "react-router-dom";
import { isAuthenticated, hasRole } from "../utils/auth";

type Props = {
  children: JSX.Element;
  roles?: string[];
};

export function ProtectedRoute({ children, roles }: Props) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !hasRole(roles)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
