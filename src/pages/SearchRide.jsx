import React, { useState } from "react";
import { searchRides } from "../services/rideService";
import RideCard from "../components/RideCard";
import { MapPin, Calendar, SearchX, Search } from "lucide-react";
import LoadingSpinner from "../components/LoadingSpinner";
import { normalizeText } from "../utils/helpers";
import { LocationAutocomplete } from "../components/MapView.jsx";

export default function SearchRide() {
  const [fromInput, setFromInput] = useState("");
  const [toInput, setToInput] = useState("");
  const [fromSel, setFromSel] = useState(null);
  const [toSel, setToSel] = useState(null);
  const [date, setDate] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const handleFromInput = (v) => {
    setFromInput(v);
    if (fromSel && v !== fromSel.display_name) setFromSel(null);
  };

  const handleToInput = (v) => {
    setToInput(v);
    if (toSel && v !== toSel.display_name) setToSel(null);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setSearched(true);

    if (!fromInput?.trim() || !toInput?.trim() || !date) {
      setError("Please fill all fields");
      setLoading(false);
      return;
    }

    try {
      const fromNorm = fromSel
        ? normalizeText(fromSel.display_name)
        : normalizeText(fromInput);
      const toNorm = toSel
        ? normalizeText(toSel.display_name)
        : normalizeText(toInput);
      const rides = await searchRides(fromNorm, toNorm, date, fromSel, toSel);
      setResults(rides);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg py-12 pt-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-1/2 h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none"></div>
      
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-heading font-extrabold text-brand-dark tracking-tight mb-4">Find Your Ride</h1>
          <p className="text-brand-muted text-lg font-medium max-w-2xl mx-auto">
            Enter your destination and travel date to find verified co-travelers and save on your journey.
          </p>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="bg-white rounded-[2rem] shadow-[0_20px_40px_rgba(0,0,0,0.06)] p-6 md:p-8 mb-12 border border-white max-w-4xl mx-auto relative overflow-visible">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-brand-primary/10 rounded-full blur-2xl pointer-events-none"></div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end relative z-10">
            <div className="w-full">
              <label htmlFor="search-from" className="block text-sm font-bold text-brand-dark mb-2 ml-1">
                Leaving from
              </label>
              <div className="relative search-input-wrapper">
                 <LocationAutocomplete
                  inputId="search-from"
                  label=""
                  inputValue={fromInput}
                  onInputChange={handleFromInput}
                  onSelect={setFromSel}
                  placeholder="City, station, or airport"
                />
              </div>
            </div>

            <div className="w-full">
              <label htmlFor="search-to" className="block text-sm font-bold text-brand-dark mb-2 ml-1">
                Going to
              </label>
              <div className="relative search-input-wrapper">
                 <LocationAutocomplete
                  inputId="search-to"
                  label=""
                  inputValue={toInput}
                  onInputChange={handleToInput}
                  onSelect={setToSel}
                  placeholder="City, station, or airport"
                />
              </div>
            </div>

            <div className="w-full">
              <label className="block text-sm font-bold text-brand-dark mb-2 ml-1">
                Date of travel
              </label>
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

            <div className="w-full">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-primary text-brand-dark py-3.5 rounded-2xl font-bold text-lg hover:bg-yellow-400 transition-all shadow-[0_0_15px_rgba(212,169,55,0.3)] hover:shadow-[0_0_20px_rgba(212,169,55,0.5)] disabled:opacity-50 flex justify-center items-center gap-2 transform hover:-translate-y-0.5 h-[52px]"
              >
                {loading ? "Searching..." : <><Search size={20} /> Search</>}
              </button>
            </div>
          </div>
        </form>

        {/* Style override for the inner LocationAutocomplete inputs to match our theme */}
        <style dangerouslySetInnerHTML={{__html: `
          .search-input-wrapper input {
             width: 100%;
             padding: 0.875rem 1rem 0.875rem 1rem;
             background-color: #f9fafb;
             border: 1px solid #e5e7eb;
             border-radius: 1rem;
             color: #111111;
             font-weight: 500;
             transition: all 0.2s;
          }
          .search-input-wrapper input:focus {
             background-color: #ffffff;
             outline: none;
             border-color: #d4a937;
             box-shadow: 0 0 0 4px rgba(212,169,55,0.1);
          }
          .search-input-wrapper .absolute.z-10 {
             border-radius: 1rem;
             box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
             border: 1px solid #f3f4f6;
             overflow: hidden;
             margin-top: 0.5rem;
          }
        `}} />

        {/* Error Message */}
        {error && (
           <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl text-sm font-medium flex items-center gap-2 mb-8 max-w-4xl mx-auto">
              <span className="w-1.5 h-1.5 bg-red-600 rounded-full inline-block"></span>
              {error}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center py-12">
            <LoadingSpinner />
          </div>
        )}

        {/* Results */}
        {searched && !loading && (
          <div className="mt-8">
            {results.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-16 bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 max-w-4xl mx-auto text-center">
                <div className="w-24 h-24 bg-brand-bg rounded-full flex items-center justify-center mb-6 border border-gray-100">
                  <SearchX className="text-brand-muted w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-brand-dark mb-3">No rides found</h3>
                <p className="text-brand-muted font-medium max-w-md">
                  We couldn't find any rides matching your search criteria. Try adjusting your locations or choosing a different date.
                </p>
              </div>
            ) : (
              <div>
                <h2 className="text-2xl font-bold text-brand-dark mb-6">Available Rides</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {results.map((ride) => (
                    <RideCard key={ride.rideId} ride={ride} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
