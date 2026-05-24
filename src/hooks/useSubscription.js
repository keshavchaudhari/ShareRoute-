import { useState } from "react";

export const useSubscription = () => {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Implement subscription logic here

  return { subscription, loading, error };
};
