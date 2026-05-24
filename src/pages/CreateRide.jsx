import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { useAuth } from "../hooks/useAuth";
import { createRide } from "../services/rideService";
import { checkSubscriptionStatus } from "../services/subscriptionService";
import { MapPin, Clock, Users, DollarSign, Navigation, Calendar } from "lucide-react";
import { toast } from "react-toastify";
import { normalizeText } from "../utils/helpers";
import LoadingSpinner from "../components/LoadingSpinner";
import { LocationAutocomplete } from "../components/MapView.jsx";

export default function CreateRide() {
  const navigate = useNavigate();
  const { user, userProfile, loading: authLoading } = useAuth();

  const [fromInput, setFromInput] = useState("");
  const [toInput, setToInput] = useState("");
  const [fromSel, setFromSel] = useState(null);
  const [toSel, setToSel] = useState(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [totalSeats, setTotalSeats] = useState(4);
  const [pricePerSeat, setPricePerSeat] = useState("");
  const [stops, setStops] = useState([]);
  const [meetingPoint, setMeetingPoint] = useState("");
  const [reachByTime, setReachByTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [subscriptionOk, setSubscriptionOk] = useState(null);

  useEffect(() => {
    if (authLoading || !user?.uid || !userProfile) return;

    let cancelled = false;
    (async () => {
      try {
        const active = await checkSubscriptionStatus(user.uid, userProfile);
        if (cancelled) return;
        if (!active) {
          toast.error("Please activate a subscription to create rides");
          navigate("/subscription", { replace: true });
          setSubscriptionOk(false);
          return;
        }
        setSubscriptionOk(true);
      } catch (err) {
        if (cancelled) return;
        toast.error(err.message);
        navigate("/subscription", { replace: true });
        setSubscriptionOk(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, user?.uid, userProfile, navigate]);

  if (authLoading || !userProfile || subscriptionOk === null) {
    return <div className="min-h-screen bg-brand-bg flex items-center justify-center"><LoadingSpinner /></div>;
  }

  if (subscriptionOk === false) {
    return null;
  }

  const handleFromInput = (v) => {
    setFromInput(v);
    if (fromSel && v !== fromSel.display_name) setFromSel(null);
  };

  const handleToInput = (v) => {
    setToInput(v);
    if (toSel && v !== toSel.display_name) setToSel(null);
  };

  const addStop = () => {
    setStops([...stops, { input: "", sel: null }]);
  };

  const removeStop = (index) => {
    const newStops = [...stops];
    newStops.splice(index, 1);
    setStops(newStops);
  };

  const handleStopInput = (index, v) => {
    const newStops = [...stops];
    newStops[index].input = v;
    if (newStops[index].sel && v !== newStops[index].sel.display_name) {
      newStops[index].sel = null;
    }
    setStops(newStops);
  };

  const handleStopSelect = (index, sel) => {
    const newStops = [...stops];
    newStops[index].sel = sel;
    setStops(newStops);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!fromSel?.lat || !toSel?.lat) {
      const msg = "Please choose both locations from the suggestions list";
      setError(msg);
      toast.error(msg);
      setLoading(false);
      return;
    }

    const fromNorm = normalizeText(fromSel.display_name);
    const toNorm = normalizeText(toSel.display_name);

    if (!fromNorm || !toNorm) {
      const msg = "From and To locations are required";
      setError(msg);
      toast.error(msg);
      setLoading(false);
      return;
    }

    if (fromNorm === toNorm) {
      const msg = "From and To locations cannot be the same";
      setError(msg);
      toast.error(msg);
      setLoading(false);
      return;
    }

    if (!date || !time) {
      const msg = "Date and time are required";
      setError(msg);
      toast.error(msg);
      setLoading(false);
      return;
    }

    const selectedDateTime = new Date(`${date}T${time}`);
    if (selectedDateTime < new Date()) {
      const msg = "Cannot create a ride in the past";
      setError(msg);
      toast.error(msg);
      setLoading(false);
      return;
    }

    if (!pricePerSeat || pricePerSeat <= 0) {
      const msg = "Price must be greater than 0";
      setError(msg);
      toast.error(msg);
      setLoading(false);
      return;
    }

    try {
      const formattedStops = stops
        .filter(s => s.sel?.lat)
        .map(s => ({
          displayName: s.sel.display_name,
          lat: s.sel.lat,
          lng: s.sel.lng,
          normalizedName: normalizeText(s.sel.display_name)
        }));

      const rideData = {
        driverName: userProfile.name,
        driverPhone: userProfile.phone || "Not provided",
        from: fromNorm,
        to: toNorm,
        stops: formattedStops,
        totalSeats,
        date,
        time,
        pricePerSeat: parseInt(pricePerSeat, 10),
      };

      const rideId = await createRide(rideData, user.uid);

      await updateDoc(doc(db, "rides", rideId), {
        fromDisplayName: fromSel.display_name,
        toDisplayName: toSel.display_name,
        fromLat: fromSel.lat,
        fromLng: fromSel.lng,
        toLat: toSel.lat,
        toLng: toSel.lng,
        fromNormalizedName: normalizeText(fromSel.display_name),
        toNormalizedName: normalizeText(toSel.display_name),
        meetingPoint,
        reachByTime,
      });

      toast.success("Ride created successfully!");
      navigate(`/ride/${rideId}`);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg py-12 pt-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
       {/* Background decorative elements */}
       <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none"></div>
       <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-3xl mx-auto relative z-10">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-heading font-extrabold text-brand-dark tracking-tight mb-2">Publish a Ride</h1>
          <p className="text-brand-muted font-medium">Share your journey, split costs, and travel together.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white p-8 md:p-10 space-y-8 relative overflow-visible">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl text-sm font-medium flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-red-600 rounded-full inline-block"></span>
              {error}
            </div>
          )}

          {/* Style override for the inner LocationAutocomplete inputs to match our theme */}
          <style dangerouslySetInnerHTML={{__html: `
            .create-input-wrapper input {
               width: 100%;
               padding: 0.875rem 1rem 0.875rem 2.75rem;
               background-color: #f9fafb;
               border: 1px solid #e5e7eb;
               border-radius: 1rem;
               color: #111111;
               font-weight: 500;
               transition: all 0.2s;
            }
            .create-input-wrapper input:focus {
               background-color: #ffffff;
               outline: none;
               border-color: #d4a937;
               box-shadow: 0 0 0 4px rgba(212,169,55,0.1);
            }
            .create-input-wrapper .absolute.z-10 {
               border-radius: 1rem;
               box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
               border: 1px solid #f3f4f6;
               overflow: hidden;
               margin-top: 0.5rem;
            }
          `}} />

          {/* Section 1: Route */}
          <div>
            <h2 className="text-xl font-bold text-brand-dark mb-6 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center text-sm border border-brand-primary/20">1</span> 
              Route Details
            </h2>
            
            <div className="bg-brand-bg rounded-2xl p-6 border border-gray-100 space-y-6">
              <div className="relative">
                <label htmlFor="create-from" className="block text-sm font-bold text-brand-dark mb-2 ml-1">Pickup Location</label>
                <div className="relative create-input-wrapper">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10 top-0 h-[52px]">
                    <div className="w-2.5 h-2.5 rounded-full bg-brand-primary ring-4 ring-brand-primary/20"></div>
                  </div>
                  <LocationAutocomplete
                    inputId="create-from"
                    label=""
                    inputValue={fromInput}
                    onInputChange={handleFromInput}
                    onSelect={setFromSel}
                    placeholder="Search pickup location (India)"
                  />
                </div>
              </div>
              
              <div className="pl-6 border-l-2 border-dashed border-gray-300 ml-2 space-y-4">
                {stops.map((stop, index) => (
                  <div key={index} className="flex items-start gap-3 relative">
                    <div className="absolute -left-[31px] top-[20px] w-4 h-0.5 bg-gray-300"></div>
                    <div className="flex-1 create-input-wrapper relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10 top-0 h-[52px]">
                        <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                      </div>
                      <LocationAutocomplete
                        inputId={`create-stop-${index}`}
                        label=""
                        inputValue={stop.input}
                        onInputChange={(v) => handleStopInput(index, v)}
                        onSelect={(sel) => handleStopSelect(index, sel)}
                        placeholder={`Search intermediate stop ${index + 1}`}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeStop(index)}
                      className="p-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors border border-transparent hover:border-red-100"
                      title="Remove stop"
                    >
                      ✕
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addStop}
                  className="text-sm text-brand-secondary font-bold hover:text-red-700 bg-brand-secondary/5 px-4 py-2 rounded-xl transition-colors border border-brand-secondary/10"
                >
                  + Add Stop
                </button>
              </div>

              <div className="relative">
                <label htmlFor="create-to" className="block text-sm font-bold text-brand-dark mb-2 ml-1">Drop-off Location</label>
                <div className="relative create-input-wrapper">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10 top-0 h-[52px]">
                    <div className="w-2.5 h-2.5 bg-brand-secondary transform rotate-45 ring-4 ring-brand-secondary/20"></div>
                  </div>
                  <LocationAutocomplete
                    inputId="create-to"
                    label=""
                    inputValue={toInput}
                    onInputChange={handleToInput}
                    onSelect={setToSel}
                    placeholder="Search drop-off location (India)"
                  />
                </div>
              </div>
            </div>
          </div>
          
          <hr className="border-gray-100" />

          {/* Section 2: Meeting Point */}
          <div>
            <h2 className="text-xl font-bold text-brand-dark mb-6 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center text-sm border border-brand-primary/20">2</span> 
              Meeting Point
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-brand-dark mb-2 ml-1">Exact Meeting Spot</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <MapPin className="text-gray-400 w-5 h-5" />
                  </div>
                  <input
                    type="text"
                    value={meetingPoint}
                    onChange={(e) => setMeetingPoint(e.target.value)}
                    placeholder="e.g. ST Bus Stand, near main gate"
                    className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-brand-dark focus:bg-white focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-brand-dark mb-2 ml-1">Riders should reach by</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Clock className="text-gray-400 w-5 h-5" />
                  </div>
                  <input
                    type="time"
                    value={reachByTime}
                    onChange={(e) => setReachByTime(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-brand-dark focus:bg-white focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all font-medium"
                  />
                </div>
              </div>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Section 3: Details */}
          <div>
            <h2 className="text-xl font-bold text-brand-dark mb-6 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center text-sm border border-brand-primary/20">3</span> 
              Schedule & Pricing
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-bold text-brand-dark mb-2 ml-1">Date</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Calendar className="text-gray-400 w-5 h-5" />
                  </div>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-brand-dark focus:bg-white focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-brand-dark mb-2 ml-1">Time</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Clock className="text-gray-400 w-5 h-5" />
                  </div>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-brand-dark focus:bg-white focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all font-medium"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-brand-dark mb-2 ml-1">Available Seats</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Users className="text-gray-400 w-5 h-5" />
                  </div>
                  <select
                    value={totalSeats}
                    onChange={(e) => setTotalSeats(parseInt(e.target.value, 10))}
                    className="w-full pl-11 pr-10 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-brand-dark focus:bg-white focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all font-medium appearance-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                      <option key={num} value={num}>
                        {num} Seat{num > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-brand-dark mb-2 ml-1">Price Per Seat (₹)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <DollarSign className="text-gray-400 w-5 h-5" />
                  </div>
                  <input
                    type="number"
                    value={pricePerSeat}
                    onChange={(e) => setPricePerSeat(e.target.value)}
                    placeholder="e.g., 500"
                    className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-brand-dark focus:bg-white focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all font-medium"
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-primary text-brand-dark py-4 rounded-2xl font-bold text-lg hover:bg-yellow-400 transition-all shadow-[0_0_15px_rgba(212,169,55,0.3)] hover:shadow-[0_0_20px_rgba(212,169,55,0.5)] transform hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 flex items-center justify-center gap-2 mt-8"
          >
            {loading ? "Publishing..." : <><Navigation size={20} /> Publish Ride</>}
          </button>
        </form>
      </div>
    </div>
  );
}
