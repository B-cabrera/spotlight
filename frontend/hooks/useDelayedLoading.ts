import { useEffect, useState } from 'react';

export const useDelayedLoading = (isLoading: boolean, delay: number = 300) => {
  const [delayedLoading, setDelayedLoading] = useState(false);

  useEffect(() => {
    let timeout: NodeJS.Timeout;

    if (isLoading) {
      timeout = setTimeout(() => setDelayedLoading(true), delay);
    } else {
      setDelayedLoading(false);
    }

    return () => clearTimeout(timeout);
  });

  return { delayedLoading };
};
