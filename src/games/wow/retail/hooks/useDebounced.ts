import { useEffect, useState } from 'react';

export const useDebounced = (value: string, delayMs: number): string => {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setSettled(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);

  return settled;
};
