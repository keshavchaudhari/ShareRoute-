import { useState } from "react";

export const useBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Implement booking logic here

  return { bookings, loading, error };
};
