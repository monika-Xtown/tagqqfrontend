// import { Navigate, Outlet, useLocation } from "react-router-dom";
// import { useAuth } from "../Context/authContext";

// const ProtectedRoute = () => {
//   const { user } = useAuth();
//   const location = useLocation();

//   if (!user) {
//     return <Navigate to="/" state={{ from: location }} replace />;
//   }

//   return <Outlet />;
// };

// export default ProtectedRoute;

// src/context/ProtectedRoute.jsx
import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./authContext";

const ProtectedRoute = ({ requiredRole }) => {
  const { auth, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return null;
  }

  // Not logged in
  if (!auth.profile) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // Wrong role
  if (requiredRole && auth.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
// ProtectedRoute.jsx ✅ FIXED


