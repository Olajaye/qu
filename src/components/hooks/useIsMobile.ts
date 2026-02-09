"use client"


import { useState, useEffect } from 'react';

const useIsMobile = (breakpoint: number = 768): boolean => {
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    // Handler to call on window resize
    const handleResize = () => {
      setIsMobile(window.innerWidth < breakpoint);
    };

    // Only run on client-side
    if (typeof window !== 'undefined') {
      // Set initial state
      handleResize();
      
      // Add event listener
      window.addEventListener('resize', handleResize);

      // Remove event listener on cleanup
      return () => window.removeEventListener('resize', handleResize);
    }
  }, [breakpoint]); // Only re-call effect if breakpoint changes

  return isMobile;
};

export default useIsMobile;