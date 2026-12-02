import { useEffect, useState } from 'react';

export const useDelayedLoading = (isLoading: boolean, delay: number = 300) => {
  const [delayedLoading, setDelayedLoading] = useState(false);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    if (isLoading) {
      timeout = setTimeout(() => setDelayedLoading(true), delay);
    } else {
      setDelayedLoading(false);
    }

    return () => clearTimeout(timeout);
  });

  return { delayedLoading };
};
