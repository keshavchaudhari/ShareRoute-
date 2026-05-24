import { useState, useEffect } from "react";
import { getAllRides, listenToDriverRides } from "../services/rideService";

export const useRides = (driverId = null) => {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let unsubscribe;
    const fetchRides = async () => {
      try {
        if (driverId) {
          unsubscribe = listenToDriverRides(driverId, (data) => {
            setRides(data);
            setLoading(false);
          });
        } else {
          const { rides } = await getAllRides();
          setRides(rides);
          setLoading(false);
        }
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchRides();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [driverId]);

  return { rides, loading, error };
};
