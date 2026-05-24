import React from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Clock, DollarSign, Users, Star } from "lucide-react";

export default function RideCard({ ride }) {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    navigate(`/ride/${ride.rideId}`);
  };

  const shortAddress = (addr) => {
    if (!addr) return "";
    const parts = addr.split(",");
    return parts.slice(0, 2).join(",").trim();
  };

  const availableSeats = ride.availableSeats || 0;

  const fullRoute = [
    ride.fromDisplayName || ride.from,
    ...(ride.stops || []).map(s => s.displayName || s.normalizedName),
    ride.toDisplayName || ride.to,
  ].map(shortAddress).join(" → ");

  return (
    <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-300 border border-gray-100 overflow-hidden flex flex-col h-full transform hover:-translate-y-1">
      <div className="p-6 flex-1 relative">
        {/* Subtle background glow */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-brand-primary/5 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex justify-between items-start mb-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-brand-primary/10 rounded-full flex items-center justify-center text-brand-primary font-bold text-xl border border-brand-primary/20 shadow-sm">
              {ride.driverName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-lg font-heading font-bold text-brand-dark">{ride.driverName}</h3>
              <p className="text-xs text-brand-muted font-medium flex items-center gap-1">
                Verified Driver <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block"></span>
              </p>
              {ride.averageRating && (
                <div className="flex items-center gap-1 mt-1">
                  <Star className="text-brand-primary w-3.5 h-3.5 fill-brand-primary" />
                  <span className="text-sm font-bold text-brand-dark">
                    {ride.averageRating}
                  </span>
                  <span className="text-xs text-brand-light">
                    ({ride.totalRatings})
                  </span>
                </div>
              )}
            </div>
          </div>
          <span className={`px-4 py-1.5 rounded-full text-xs font-bold border ${
            availableSeats > 0
              ? "bg-green-50 text-green-700 border-green-200"
              : "bg-red-50 text-red-700 border-red-200"
          }`}>
            {availableSeats} {availableSeats === 1 ? 'Seat' : 'Seats'} Left
          </span>
        </div>

        <div className="space-y-5 relative z-10">
          <div className="flex flex-col text-brand-text bg-brand-bg/50 p-4 rounded-2xl border border-gray-50">
            <div className="flex items-start">
              <div className="w-6 h-6 rounded-full bg-brand-secondary/10 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                <MapPin className="text-brand-secondary w-3.5 h-3.5" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-relaxed">{fullRoute}</p>
              </div>
            </div>
            {ride.matchType === "nearby" && ride.nearbyPickupKm && (
              <div className="text-xs text-brand-secondary bg-brand-secondary/5 px-3 py-1.5 rounded-lg mt-3 inline-flex items-center gap-1.5 ml-9 border border-brand-secondary/10">
                <span>📍 Nearest pickup:</span> 
                <span className="font-semibold">{shortAddress(ride.suggestedPickup)}</span>
                <span className="opacity-70">({ride.nearbyPickupKm} km away)</span>
              </div>
            )}
            {ride.matchType === "stop" && (
              <div className="text-xs text-brand-primary bg-brand-primary/5 px-3 py-1.5 rounded-lg mt-3 inline-flex items-center gap-1.5 ml-9 border border-brand-primary/10 text-brand-dark">
                <span>🛑 Board at:</span> 
                <span className="font-semibold">{shortAddress(ride.suggestedPickup)}</span>
              </div>
            )}
          </div>

          <div className="flex items-center text-brand-text bg-gray-50/80 p-3.5 rounded-2xl border border-gray-100">
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center mr-3 shadow-sm">
              <Clock className="text-brand-muted w-4 h-4" />
            </div>
            <span className="text-sm font-semibold tracking-wide">
              {ride.date} <span className="mx-2 text-gray-300">|</span> {ride.time}
            </span>
          </div>

          <div className="flex items-center justify-between pt-2">
             <div className="flex items-center text-brand-muted">
                <Users className="mr-2 w-4 h-4" />
                <span className="text-sm font-medium">{ride.totalSeats} Total</span>
             </div>
             <div className="flex items-center text-brand-dark font-bold text-2xl">
                <DollarSign className="text-green-600 w-5 h-5 mr-0.5" />
                <span>{ride.pricePerSeat}</span>
             </div>
          </div>
        </div>
      </div>

      <div className="p-5 border-t border-gray-100 bg-white">
        <button
          onClick={handleViewDetails}
          className="w-full bg-brand-primary text-brand-dark py-3.5 rounded-xl font-bold text-sm uppercase tracking-wider hover:bg-yellow-400 transition-all shadow-[0_0_15px_rgba(212,169,55,0.2)] hover:shadow-[0_0_20px_rgba(212,169,55,0.4)]"
        >
          View Details
        </button>
      </div>
    </div>
  );
}
