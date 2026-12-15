import { useEffect, useState } from 'react';

export const useDelayedLoading = (isLoading: boolean, delay: number = 300) => {
  const [delayPassed, setDelayPassed] = useState(false);

  useEffect(() => {
    if (!isLoading) return;

    const timeout = setTimeout(() => setDelayPassed(true), delay);
    return () => {
      clearTimeout(timeout);
      setDelayPassed(false);
    };
  }, [isLoading, delay]);

  return { delayedLoading: isLoading && delayPassed };
};
