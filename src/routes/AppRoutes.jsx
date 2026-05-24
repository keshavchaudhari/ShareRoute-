import React from "react";
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";

// Pages
import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import DriverDashboard from "../pages/DriverDashboard";
import RiderDashboard from "../pages/RiderDashboard";
import CreateRide from "../pages/CreateRide";
import SearchRide from "../pages/SearchRide";
import RideDetails from "../pages/RideDetails";
import Subscription from "../pages/Subscription";
import NotFound from "../pages/NotFound";
import Profile from "../pages/Profile";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Routes - Rider */}
      <Route
        path="/rider-dashboard"
        element={
          <ProtectedRoute requiredRole="rider">
            <RiderDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/search-ride"
        element={
          <ProtectedRoute requiredRole="rider">
            <SearchRide />
          </ProtectedRoute>
        }
      />

      {/* Protected Routes - Driver */}
      <Route
        path="/driver-dashboard"
        element={
          <ProtectedRoute requiredRole="driver">
            <DriverDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/create-ride"
        element={
          <ProtectedRoute requiredRole="driver">
            <CreateRide />
          </ProtectedRoute>
        }
      />

      {/* Protected Routes - Both */}
      <Route
        path="/ride/:rideId"
        element={
          <ProtectedRoute>
            <RideDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/subscription"
        element={
          <ProtectedRoute requiredRole="driver">
            <Subscription />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
