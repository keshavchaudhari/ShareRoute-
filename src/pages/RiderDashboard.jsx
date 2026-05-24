import React, { useEffect, useState, useRef } from "react";
import { useAuth } from "../hooks/useAuth";
import { listenToRiderBookings, cancelBookingByRider } from "../services/bookingService";
import { getRideById } from "../services/rideService";
import { submitRating } from "../services/ratingService";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { MapPin, Clock, User, XCircle, Star } from "lucide-react";
import LoadingSpinner from "../components/LoadingSpinner";
import { toast } from "react-toastify";

export default function RiderDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [rides, setRides] = useState({});
  const [loading, setLoading] = useState(true);
  const [ratingFor, setRatingFor] = useState(null);
  const fetchedRideIds = useRef(new Set());

  const getStatusStyle = (status) => {
    switch (status) {
      case "accepted":
        return "bg-green-50 text-green-700 border-green-200";
      case "rejected":
        return "bg-red-50 text-red-700 border-red-200";
      case "cancelled":
        return "bg-gray-50 text-gray-700 border-gray-200";
      default:
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
    }
  };

  const getStatusMessage = (bookingStatus, rideStatus) => {
    if (bookingStatus === "cancelled")
      return { text: "Booking cancelled.", color: "text-gray-500" };
    if (bookingStatus === "rejected")
      return { text: "Driver rejected your booking.", color: "text-red-500" };
    if (bookingStatus === "completed")
      return { text: "Ride completed! Hope you had a great journey. ✓", color: "text-brand-primary" };
    if (bookingStatus === "accepted" && rideStatus === "ongoing")
      return { text: "Ride in Progress 🚗 Driver is on the way!", color: "text-green-600" };
    if (bookingStatus === "accepted")
      return { text: "✓ Driver accepted! Check meeting point below.", color: "text-green-600" };
    return { text: "Waiting for driver approval...", color: "text-yellow-600" };
  };

  const shortAddress = (addr) => {
    if (!addr) return "";
    const parts = addr.split(",");
    return parts.slice(0, 2).join(",").trim();
  };

  const handleSubmitRating = async (booking) => {
    try {
      await submitRating({
        rideId: booking.rideId,
        riderId: user.uid,
        driverId: rides[booking.rideId]?.driverId,
        rating: ratingFor.star,
      });
      await updateDoc(doc(db, "bookings", booking.bookingId), { rated: true });
      toast.success("Rating submitted! Thank you.");
      setRatingFor(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    if (!user) return;

    const unsubscribe = listenToRiderBookings(user.uid, async (bookingsData) => {
      setBookings(bookingsData);
      for (const booking of bookingsData) {
        if (!fetchedRideIds.current.has(booking.rideId)) {
          fetchedRideIds.current.add(booking.rideId);
          try {
            const rideData = await getRideById(booking.rideId);
            setRides(prev => ({ ...prev, [booking.rideId]: rideData }));
          } catch (e) {
            console.error(e);
          }
        }
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const handleCancelBooking = async (rideId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    
    try {
      await cancelBookingByRider(rideId, user.uid);
      toast.success("Booking cancelled successfully!");
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-brand-bg py-12 pt-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-10">
          <h1 className="text-4xl font-heading font-extrabold text-brand-dark tracking-tight">My Bookings</h1>
          <p className="text-brand-muted mt-2 font-medium">Keep track of your upcoming and past rides</p>
        </div>

        {bookings.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
             <div className="w-20 h-20 bg-brand-bg rounded-full flex items-center justify-center mx-auto mb-6 border border-gray-100">
               <span className="text-3xl">🛣️</span>
             </div>
            <p className="text-brand-dark text-2xl font-bold mb-2">No bookings yet</p>
            <p className="text-brand-muted font-medium">Search for rides and start traveling sustainably.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {bookings.map((booking) => {
              const ride = rides[booking.rideId];
              const msg = getStatusMessage(booking.status, ride?.status);

              return ride ? (
                <div key={booking.bookingId} className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300 border border-gray-100 p-6 relative overflow-hidden flex flex-col h-full transform hover:-translate-y-1">
                  {/* Status Indicator Bar */}
                  <div className={`absolute top-0 left-0 w-full h-1.5 ${
                    booking.status === 'accepted' ? 'bg-green-500' :
                    booking.status === 'pending' ? 'bg-brand-primary' :
                    booking.status === 'completed' ? 'bg-brand-dark' : 'bg-red-500'
                  }`}></div>

                  <div className="flex justify-between items-start mb-6 pt-2">
                    <h2 className="text-lg font-heading font-bold text-brand-dark leading-tight pr-2">
                      {shortAddress(ride?.from)} <span className="text-brand-muted font-normal text-sm mx-1">→</span> {shortAddress(ride?.to)}
                    </h2>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border whitespace-nowrap ${getStatusStyle(
                        booking.status
                      )}`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="space-y-4 mb-6 bg-brand-bg rounded-2xl p-4 border border-gray-100 flex-1">
                    <div className="flex items-center text-brand-dark">
                      <div className="w-8 h-8 rounded-full bg-brand-primary/10 flex items-center justify-center mr-3 border border-brand-primary/20">
                        <User className="text-brand-primary w-4 h-4" />
                      </div>
                      <span className="font-bold">{ride.driverName}</span>
                    </div>
                    <div className="flex items-center text-brand-dark">
                      <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center mr-3 shadow-sm">
                        <Clock className="text-brand-muted w-4 h-4" />
                      </div>
                      <span className="font-semibold text-sm">{ride.date} <span className="mx-1 text-gray-300">|</span> {ride.time}</span>
                    </div>
                    <div className="flex items-center text-brand-dark">
                      <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center mr-3 border border-green-100">
                        <span className="text-green-600 font-bold">₹</span>
                      </div>
                      <span className="font-bold text-lg">{ride.pricePerSeat} <span className="text-xs font-medium text-brand-muted">per seat</span></span>
                    </div>
                  </div>

                  {booking.status === "accepted" && ride && (
                    <div className="bg-brand-primary/5 border border-brand-primary/20 rounded-2xl p-4 mb-6 space-y-3">
                      <p className="text-brand-dark font-bold text-sm flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-green-500 inline-block"></span> Booking Accepted!
                      </p>
                      {ride.meetingPoint && (
                        <div className="flex items-start gap-3 text-sm text-brand-dark">
                          <span className="text-lg">📍</span>
                          <div>
                            <p className="font-bold">Meeting Point</p>
                            <p className="font-medium text-brand-muted">{ride.meetingPoint}</p>
                          </div>
                        </div>
                      )}
                      {ride.reachByTime && (
                        <div className="flex items-center gap-3 text-sm text-brand-dark">
                          <span className="text-lg">🕕</span>
                          <div>
                            <p className="font-bold">Reach by: {ride.reachByTime}</p>
                            <p className="text-xs font-medium text-brand-muted">Please arrive early</p>
                          </div>
                        </div>
                      )}
                      {ride.driverPhone && (
                        <div className="flex items-center gap-3 text-sm text-brand-dark mt-2 pt-2 border-t border-brand-primary/10">
                          <span className="text-lg">📞</span>
                          <a href={`tel:${ride.driverPhone}`} className="text-brand-dark font-bold hover:text-brand-primary transition-colors">
                            {ride.driverPhone}
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  <p className={`text-sm font-bold ${msg.color} mb-6 text-center bg-gray-50 p-2 rounded-lg border border-gray-100`}>{msg.text}</p>

                  {booking.status === "completed" && !booking.rated && (
                    <div className="mt-auto bg-brand-dark rounded-2xl p-5 mb-4 shadow-lg relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/20 rounded-full blur-xl"></div>
                      <p className="text-sm font-bold text-white mb-3 relative z-10">
                        Rate {ride?.driverName}
                      </p>
                      <div className="flex gap-2 mb-4 relative z-10">
                        {[1,2,3,4,5].map(star => (
                          <button
                            key={star}
                            onClick={() => setRatingFor({ bookingId: booking.bookingId, star })}
                            className={`transition hover:scale-110 ${
                              ratingFor?.bookingId === booking.bookingId &&
                              ratingFor.star >= star
                                ? "text-brand-primary"
                                : "text-gray-600"
                            }`}
                          >
                            <Star className={`w-6 h-6 ${ratingFor?.bookingId === booking.bookingId && ratingFor.star >= star ? 'fill-brand-primary' : ''}`} />
                          </button>
                        ))}
                      </div>
                      {ratingFor?.bookingId === booking.bookingId && (
                        <button
                          onClick={() => handleSubmitRating(booking)}
                          className="w-full bg-brand-primary text-brand-dark py-2 rounded-xl text-sm font-bold hover:bg-yellow-400 transition-colors relative z-10"
                        >
                          Submit Rating
                        </button>
                      )}
                    </div>
                  )}

                  {booking.status === "pending" && (
                    <button 
                      onClick={() => handleCancelBooking(booking.rideId)}
                      className="w-full mt-auto text-red-600 bg-red-50 hover:bg-red-600 hover:text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 border border-red-200"
                    >
                      <XCircle size={18} /> Cancel Booking
                    </button>
                  )}
                </div>
              ) : null;
            })}
          </div>
        )}
      </div>
    </div>
  );
}
