import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../hooks/useAuth";
import { listenToDriverRides, acceptBooking, cancelBooking, cancelRide, startRide, completeRide } from "../services/rideService";
import { useNavigate } from "react-router-dom";
import { doc, updateDoc, Timestamp } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { MapPin, Clock, Users, Check, X, Navigation } from "lucide-react";
import LoadingSpinner from "../components/LoadingSpinner";
import { toast } from "react-toastify";

export default function DriverDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);
  const activeRideIdsRef = useRef([]);

  useEffect(() => {
    if (!user) return;

    setLoading(true);
    const unsubscribe = listenToDriverRides(user.uid, (ridesData) => {
      setRides(ridesData);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  useEffect(() => {
    activeRideIdsRef.current = rides
      .filter((r) => r.status === "active")
      .map((r) => r.rideId);
  }, [rides]);

  useEffect(() => {
    if (!user?.uid || !navigator.geolocation) return;

    let lastSent = 0;
    const MIN_INTERVAL_MS = 5000;

    const watchId = navigator.geolocation.watchPosition(
      async (pos) => {
        const now = Date.now();
        if (now - lastSent < MIN_INTERVAL_MS) return;
        lastSent = now;

        const ids = activeRideIdsRef.current;
        if (!ids.length) return;

        const { latitude: lat, longitude: lng } = pos.coords;
        const payload = {
          driverLocation: {
            lat,
            lng,
            updatedAt: Timestamp.now(),
          },
        };

        try {
          await Promise.all(
            ids.map((id) => updateDoc(doc(db, "rides", id), payload))
          );
        } catch (e) {
          console.error("Driver location update failed:", e);
        }
      },
      (err) => {
        console.error("Geolocation error:", err);
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [user?.uid]);

  const handleAcceptBooking = async (rideId, passengerId) => {
    setActionLoading(`${rideId}-${passengerId}`);
    try {
      await acceptBooking(rideId, passengerId);
      toast.success("Booking accepted!");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectBooking = async (rideId, passengerId) => {
    setActionLoading(`reject-${rideId}-${passengerId}`);
    try {
      await cancelBooking(rideId, passengerId);
      toast.success("Booking rejected!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleStartRide = async (rideId) => {
    if (!window.confirm("Start this ride now?")) return;
    try {
      await startRide(rideId);
      toast.success("Ride started! Safe journey.");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCompleteRide = async (rideId) => {
    if (!window.confirm("Mark this ride as completed?")) return;
    try {
      await completeRide(rideId);
      toast.success("Ride completed successfully!");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCancelRide = async (rideId) => {
    if (!window.confirm("Are you sure you want to cancel this ride?")) return;

    try {
      await cancelRide(rideId);
      toast.success("Ride cancelled!");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-brand-bg py-12 pt-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
          <div>
            <h1 className="text-4xl font-heading font-extrabold text-brand-dark tracking-tight">Driver Dashboard</h1>
            <p className="text-brand-muted mt-2 font-medium">Manage your active rides and bookings</p>
          </div>
          <button
            onClick={() => navigate("/create-ride")}
            className="bg-brand-primary text-brand-dark px-6 py-3.5 rounded-xl font-bold hover:bg-yellow-400 transition-all shadow-[0_0_15px_rgba(212,169,55,0.3)] hover:shadow-[0_0_25px_rgba(212,169,55,0.5)] transform hover:-translate-y-0.5 whitespace-nowrap"
          >
            + Create New Ride
          </button>
        </div>

        {error && (
           <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl text-sm font-medium flex items-center gap-2 mb-8">
              <span className="w-1.5 h-1.5 bg-red-600 rounded-full inline-block"></span>
              {error}
          </div>
        )}

        {rides.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
            <div className="w-20 h-20 bg-brand-bg rounded-full flex items-center justify-center mx-auto mb-6">
              <Navigation className="text-brand-muted w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-brand-dark mb-2">No rides created yet</h3>
            <p className="text-brand-muted text-lg mb-8">Start sharing your journey to earn and save.</p>
            <button
              onClick={() => navigate("/create-ride")}
              className="bg-brand-dark text-white px-8 py-3.5 rounded-xl font-bold hover:bg-black transition-all"
            >
              Create Your First Ride
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {rides.map((ride) => (
              <div key={ride.rideId} className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 p-6 sm:p-8 relative overflow-hidden transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
                {/* Subtle Glow */}
                <div className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none -translate-y-1/2 translate-x-1/2 ${
                    ride.status === "active" ? "bg-green-400" : ride.status === "ongoing" ? "bg-blue-400" : "bg-gray-400"
                }`}></div>

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 relative z-10">
                  <div>
                    <h2 className="text-2xl font-heading font-extrabold text-brand-dark capitalize leading-tight">
                      {ride.from} <span className="text-brand-muted font-normal mx-2">→</span> {ride.to}
                    </h2>
                    <p className="text-brand-muted font-medium mt-1 flex items-center gap-2">
                      <Clock className="w-4 h-4" /> {ride.date} at {ride.time}
                    </p>
                  </div>
                  <span className={`px-4 py-1.5 rounded-full font-bold text-xs border uppercase tracking-wider ${
                    ride.status === "active"
                      ? "bg-green-50 text-green-700 border-green-200"
                      : ride.status === "ongoing"
                      ? "bg-blue-50 text-blue-700 border-blue-200"
                      : ride.status === "completed"
                      ? "bg-gray-50 text-gray-700 border-gray-200"
                      : "bg-red-50 text-red-700 border-red-200"
                  }`}>
                    {ride.status}
                  </span>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-8 pb-8 border-b border-gray-100">
                  <div className="bg-brand-bg rounded-2xl p-4 text-center">
                    <p className="text-brand-muted text-xs font-bold uppercase tracking-wider mb-1">Total Seats</p>
                    <p className="text-2xl font-bold text-brand-dark">{ride.totalSeats}</p>
                  </div>
                  <div className="bg-brand-bg rounded-2xl p-4 text-center">
                    <p className="text-brand-muted text-xs font-bold uppercase tracking-wider mb-1">Booked</p>
                    <p className="text-2xl font-bold text-brand-dark">{ride.bookedSeats}</p>
                  </div>
                  <div className="bg-brand-bg rounded-2xl p-4 text-center">
                    <p className="text-brand-muted text-xs font-bold uppercase tracking-wider mb-1">Price/Seat</p>
                    <p className="text-2xl font-bold text-green-600">₹{ride.pricePerSeat}</p>
                  </div>
                </div>

                {/* Passengers */}
                <div className="relative z-10">
                  <h3 className="text-xl font-bold text-brand-dark mb-5 flex items-center gap-2">
                    <Users className="w-5 h-5 text-brand-primary" /> Passengers ({ride.passengers?.length || 0})
                  </h3>

                  {ride.passengers && ride.passengers.length > 0 ? (
                    <div className="space-y-4">
                      {ride.passengers.map((passenger, index) => (
                        <div
                          key={index}
                          className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow"
                        >
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-brand-primary/10 rounded-full flex items-center justify-center font-bold text-brand-primary border border-brand-primary/20">
                                {passenger.riderName.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-bold text-brand-dark">{passenger.riderName}</p>
                                <p className="text-xs text-brand-muted font-medium">{passenger.riderPhone}</p>
                              </div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${
                              passenger.status === "accepted"
                                ? "bg-green-50 text-green-700 border-green-200"
                                : passenger.status === "pending"
                                ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                                : "bg-red-50 text-red-700 border-red-200"
                            }`}>
                              {passenger.status}
                            </span>
                          </div>

                          <div className="bg-brand-bg rounded-xl p-3 mb-4 border border-gray-100">
                             <p className="text-sm text-brand-dark font-medium capitalize flex items-center gap-2">
                              <MapPin className="text-brand-secondary w-4 h-4" />
                              {passenger.from} <span className="text-brand-muted text-xs">→</span> {passenger.to}
                            </p>
                          </div>

                          {passenger.status === "pending" && (
                            <div className="flex gap-3">
                              <button
                                onClick={() => handleAcceptBooking(ride.rideId, passenger.userId)}
                                disabled={actionLoading === `${ride.rideId}-${passenger.userId}`}
                                className="flex-1 bg-green-500 text-white py-2.5 rounded-xl font-bold hover:bg-green-600 transition flex items-center justify-center gap-2 disabled:opacity-50"
                              >
                                <Check size={18} /> Accept
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRejectBooking(ride.rideId, passenger.userId)}
                                disabled={actionLoading === `reject-${ride.rideId}-${passenger.userId}`}
                                className="flex-1 bg-red-50 text-red-600 border border-red-200 py-2.5 rounded-xl font-bold hover:bg-red-100 transition flex items-center justify-center gap-2 disabled:opacity-50"
                              >
                                <X size={18} /> Reject
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-brand-bg rounded-2xl p-6 text-center border border-gray-100">
                       <p className="text-brand-muted font-medium">No bookings received yet</p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-8 flex flex-col sm:flex-row gap-4 relative z-10">
                  {ride.status === "active" &&
                   ride.passengers?.some(p => p.status === "accepted") && (
                    <button
                      onClick={() => handleStartRide(ride.rideId)}
                      className="flex-1 bg-brand-primary text-brand-dark py-3.5 rounded-xl font-bold hover:bg-yellow-400 transition-all shadow-[0_0_15px_rgba(212,169,55,0.3)] transform hover:-translate-y-0.5"
                    >
                      🚗 Start Ride
                    </button>
                  )}
                  {ride.status === "ongoing" && (
                    <button
                      onClick={() => handleCompleteRide(ride.rideId)}
                      className="flex-1 bg-brand-dark text-white py-3.5 rounded-xl font-bold hover:bg-black transition-all shadow-lg transform hover:-translate-y-0.5"
                    >
                      ✓ Complete Ride
                    </button>
                  )}
                  {ride.status === "active" && (
                    <button
                      onClick={() => handleCancelRide(ride.rideId)}
                      className="flex-1 bg-red-50 text-red-600 border border-red-200 py-3.5 rounded-xl font-bold hover:bg-red-100 transition-all"
                    >
                      Cancel Ride
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
