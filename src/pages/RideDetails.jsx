import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { listenToRide } from "../services/rideService";
import { createBooking } from "../services/bookingService";
import { MapPin, Clock, Users, DollarSign, Phone, ArrowLeft, Navigation, ShieldCheck } from "lucide-react";
import LoadingSpinner from "../components/LoadingSpinner";
import Loader from "../components/Loader.jsx";
import { toast } from "react-toastify";
import MapView, {
  nominatimGeocodeOne,
  fetchOsrmDrivingRoute,
} from "../components/MapView.jsx";

export default function RideDetails() {
  const { rideId } = useParams();
  const navigate = useNavigate();
  const { user, userProfile } = useAuth();
  const [ride, setRide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState(false);

  const [mapPickup, setMapPickup] = useState(null);
  const [mapDropoff, setMapDropoff] = useState(null);
  const [mapRoute, setMapRoute] = useState(null);
  const [mapMeta, setMapMeta] = useState(null);
  const [mapLoading, setMapLoading] = useState(true);

  useEffect(() => {
    if (!rideId) return;

    const unsubscribe = listenToRide(rideId, (rideData) => {
      setRide(rideData);
      setLoading(false);
    });

    return unsubscribe;
  }, [rideId]);

  useEffect(() => {
    if (!ride?.rideId) return;

    let cancelled = false;
    setMapLoading(true);

    (async () => {
      try {
        let pu;
        let dr;

        if (ride.fromLat != null && ride.fromLng != null) {
          pu = {
            lat: ride.fromLat,
            lng: ride.fromLng,
            label: ride.fromDisplayName || ride.from,
          };
        } else {
          const g = await nominatimGeocodeOne(String(ride.from ?? ""));
          if (cancelled) return;
          if (!g) {
            setMapPickup(null);
            setMapDropoff(null);
            setMapRoute(null);
            setMapMeta(null);
            setMapLoading(false);
            return;
          }
          pu = {
            lat: g.lat,
            lng: g.lng,
            label: ride.fromDisplayName || ride.from || g.display_name,
          };
        }

        if (ride.toLat != null && ride.toLng != null) {
          dr = {
            lat: ride.toLat,
            lng: ride.toLng,
            label: ride.toDisplayName || ride.to,
          };
        } else {
          const g = await nominatimGeocodeOne(String(ride.to ?? ""));
          if (cancelled) return;
          if (!g) {
            setMapPickup(null);
            setMapDropoff(null);
            setMapRoute(null);
            setMapMeta(null);
            setMapLoading(false);
            return;
          }
          dr = {
            lat: g.lat,
            lng: g.lng,
            label: ride.toDisplayName || ride.to || g.display_name,
          };
        }

        if (cancelled) return;
        setMapPickup(pu);
        setMapDropoff(dr);

        const osrm = await fetchOsrmDrivingRoute(pu.lat, pu.lng, dr.lat, dr.lng);
        if (cancelled) return;
        if (osrm) {
          setMapRoute(osrm.positions);
          setMapMeta({
            distanceKm: osrm.distanceKm,
            durationMins: osrm.durationMins,
          });
        } else {
          setMapRoute(null);
          setMapMeta(null);
        }
      } catch {
        if (!cancelled) {
          setMapRoute(null);
          setMapMeta(null);
        }
      } finally {
        if (!cancelled) setMapLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    ride?.rideId,
    ride?.from,
    ride?.to,
    ride?.fromLat,
    ride?.fromLng,
    ride?.toLat,
    ride?.toLng,
    ride?.fromDisplayName,
    ride?.toDisplayName,
  ]);

  const handleBooking = async () => {
    setError("");
    setBooking(true);

    if (!user) {
      setBooking(false);
      navigate("/login");
      return;
    }

    try {
      await createBooking({
        rideId,
        riderId: user.uid,
        riderName: userProfile.name,
        riderPhone: userProfile.phone || "Not provided",
        from: ride.from,
        to: ride.to,
      });

      toast.success("Booking request sent to driver!");
      navigate("/rider-dashboard");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-brand-bg flex items-center justify-center"><LoadingSpinner /></div>;
  if (!ride) return <div className="text-center p-12 bg-brand-bg min-h-screen text-brand-dark font-bold text-xl pt-32">Ride not found</div>;

  const availableSeats = ride.availableSeats || 0;

  const showDriverLive =
    ride.status === "active" &&
    userProfile?.role === "rider" &&
    ride.driverLocation?.lat != null &&
    ride.driverLocation?.lng != null;

  const driverPosition = showDriverLive
    ? { lat: ride.driverLocation.lat, lng: ride.driverLocation.lng }
    : null;

  return (
    <div className="min-h-screen bg-brand-bg py-12 pt-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-1/2 h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none"></div>

      <div className="max-w-4xl mx-auto relative z-10">
        <button
          onClick={() => navigate(-1)}
          className="text-brand-dark hover:text-brand-primary font-bold mb-8 flex items-center transition-colors bg-white/50 px-4 py-2 rounded-full border border-gray-200 shadow-sm w-fit"
        >
          <ArrowLeft className="mr-2 w-4 h-4" /> Back
        </button>

        <div className="bg-white rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.06)] border border-white overflow-hidden relative">
          {/* Top Decorative Glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/4"></div>

          {error && (
             <div className="mx-8 mt-8 bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl text-sm font-medium flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-red-600 rounded-full inline-block"></span>
                {error}
            </div>
          )}

          {/* Header Section */}
          <div className="p-8 md:p-10 pb-6 border-b border-gray-100">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 bg-brand-primary/10 rounded-full flex items-center justify-center text-brand-primary font-bold text-2xl border border-brand-primary/20 shadow-sm relative">
                  {ride.driverName.charAt(0).toUpperCase()}
                  <div className="absolute bottom-0 right-0 w-5 h-5 bg-green-500 border-2 border-white rounded-full flex items-center justify-center">
                    <ShieldCheck className="w-3 h-3 text-white" />
                  </div>
                </div>
                <div>
                  <h1 className="text-3xl font-heading font-extrabold text-brand-dark leading-tight">{ride.driverName}'s Ride</h1>
                  <p className="text-brand-muted font-medium flex items-center gap-1 mt-1">
                    Verified Driver
                  </p>
                </div>
              </div>
              <div className="flex items-center text-brand-dark bg-brand-bg px-5 py-3 rounded-2xl border border-gray-100 shadow-sm">
                <Users className="mr-3 text-brand-primary w-5 h-5" />
                <span className="font-bold text-lg">{availableSeats} <span className="text-sm font-medium text-brand-muted">seats left</span></span>
              </div>
            </div>
          </div>

          <div className="p-8 md:p-10 space-y-10">
            {/* Route Timeline */}
            <div className="bg-brand-bg rounded-3xl p-8 border border-gray-100">
              <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6 flex items-center">
                <Navigation className="mr-2 w-4 h-4 text-brand-primary" /> Journey Route
              </h2>
              <div className="flex flex-col space-y-6 relative ml-3">
                {/* Connecting Line */}
                <div className="absolute top-4 bottom-4 left-1.5 w-0.5 bg-gradient-to-b from-brand-primary to-brand-secondary"></div>

                {/* Pickup */}
                <div className="flex items-start z-10 relative">
                  <div className="w-3.5 h-3.5 rounded-full bg-brand-primary border-4 border-brand-bg shadow-sm mt-1.5"></div>
                  <div className="ml-6 bg-white p-4 rounded-2xl shadow-sm border border-gray-50 flex-1">
                    <p className="text-xs text-brand-muted font-bold uppercase tracking-wider mb-1">Pickup</p>
                    <p className="text-lg font-bold text-brand-dark capitalize leading-tight">{ride.from}</p>
                    {ride.meetingPoint && (
                      <div className="mt-3 text-sm text-brand-secondary bg-brand-secondary/5 px-3 py-2 rounded-xl inline-flex items-center gap-2 border border-brand-secondary/10">
                        <span>📍</span> <span className="font-medium">{ride.meetingPoint}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Dropoff */}
                <div className="flex items-start z-10 relative">
                  <div className="w-3.5 h-3.5 rounded-full bg-brand-secondary border-4 border-brand-bg shadow-sm mt-1.5"></div>
                  <div className="ml-6 bg-white p-4 rounded-2xl shadow-sm border border-gray-50 flex-1">
                    <p className="text-xs text-brand-muted font-bold uppercase tracking-wider mb-1">Dropoff</p>
                    <p className="text-lg font-bold text-brand-dark capitalize leading-tight">{ride.to}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center p-6 border border-gray-100 rounded-3xl hover:border-brand-primary/30 transition-colors group bg-white shadow-[0_4px_20px_rgb(0,0,0,0.02)]">
                <div className="w-12 h-12 bg-brand-bg rounded-full flex items-center justify-center mr-5 group-hover:bg-brand-primary/10 transition-colors">
                  <Clock className="text-brand-muted group-hover:text-brand-primary w-6 h-6 transition-colors" />
                </div>
                <div>
                  <p className="text-xs text-brand-muted font-bold uppercase tracking-wider mb-1">Date & Time</p>
                  <p className="font-bold text-brand-dark text-lg">{ride.date} <span className="text-gray-300 mx-1">|</span> {ride.time}</p>
                </div>
              </div>

              <div className="flex items-center p-6 border border-gray-100 rounded-3xl hover:border-brand-primary/30 transition-colors group bg-white shadow-[0_4px_20px_rgb(0,0,0,0.02)]">
                <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mr-5 border border-green-100 group-hover:bg-green-100 transition-colors">
                  <DollarSign className="text-green-600 w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-brand-muted font-bold uppercase tracking-wider mb-1">Price Per Seat</p>
                  <p className="font-bold text-brand-dark text-2xl leading-none">₹{ride.pricePerSeat}</p>
                </div>
              </div>
            </div>

            {/* Map */}
            <div className="rounded-3xl overflow-hidden border border-gray-100 shadow-sm relative">
               <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl shadow-sm border border-white font-bold text-sm text-brand-dark">
                  Route Map
               </div>
              {mapLoading && (
                <div className="flex justify-center items-center h-[420px] bg-brand-bg">
                  <Loader />
                </div>
              )}
              {!mapLoading && mapPickup && mapDropoff && (
                <MapView
                  mapKey={ride.rideId}
                  pickup={mapPickup}
                  dropoff={mapDropoff}
                  routePositions={mapRoute}
                  routeMeta={mapMeta}
                  driverPosition={driverPosition}
                  heightClass="h-[420px]"
                />
              )}
              {!mapLoading && (!mapPickup || !mapDropoff) && (
                <div className="flex justify-center items-center h-[420px] bg-brand-bg text-brand-muted font-medium">
                  Map could not be loaded for this route.
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="pt-6 border-t border-gray-100">
               {/* Availability Check */}
              <div className="mb-6">
                {availableSeats > 0 ? (
                  <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-sm">
                    <span className="w-2 h-2 rounded-full bg-green-500 inline-block"></span>
                    {availableSeats} seat{availableSeats !== 1 ? "s" : ""} available to book instantly
                  </div>
                ) : (
                  <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-sm">
                    <span className="w-2 h-2 rounded-full bg-red-500 inline-block"></span>
                    Ride is fully booked
                  </div>
                )}
              </div>

              {/* Book Button */}
              {user && userProfile?.role === "rider" && user.uid !== ride?.driverId && (
                <button
                  onClick={handleBooking}
                  disabled={booking || availableSeats === 0}
                  className="w-full bg-brand-primary text-brand-dark py-4.5 rounded-2xl font-bold text-lg hover:bg-yellow-400 transition-all shadow-[0_0_15px_rgba(212,169,55,0.3)] hover:shadow-[0_0_25px_rgba(212,169,55,0.5)] transform hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 disabled:shadow-none flex items-center justify-center gap-2 h-16"
                >
                  {booking ? "Sending Request..." : availableSeats > 0 ? "Book Ride Now" : "Fully Booked"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
