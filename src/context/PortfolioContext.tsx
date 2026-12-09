"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import {
  PortfolioContentData,
  DEFAULT_PORTFOLIO_CONTENT,
  CMS_SEED_VERSION,
} from "@/lib/portfolioModel";

interface PortfolioContextType {
  data: PortfolioContentData;
  isLoading: boolean;
  refreshData: () => Promise<void>;
  updateLocalData: (newData: PortfolioContentData) => void;
}

const PortfolioContext = createContext<PortfolioContextType>({
  data: DEFAULT_PORTFOLIO_CONTENT,
  isLoading: false,
  refreshData: async () => {},
  updateLocalData: () => {},
});

export const PortfolioProvider: React.FC<{
  children: React.ReactNode;
  initialData?: PortfolioContentData;
}> = ({ children, initialData }) => {
  // Always initialize from SSR initialData (or matching defaults) so initial client render matches SSR 100%
  // with zero hydration mismatch and zero flash of stale localStorage text.
  const [data, setData] = useState<PortfolioContentData>(() => {
    return initialData || DEFAULT_PORTFOLIO_CONTENT;
  });

  const [isLoading, setIsLoading] = useState<boolean>(!initialData);

  const fetchLatest = async () => {
    try {
      const res = await fetch("/api/portfolio-data", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();

        let shouldApplyServer = true;
        if (typeof window !== "undefined") {
          try {
            const cached = localStorage.getItem("portfolio_cached_data");
            if (cached) {
              const localData = JSON.parse(cached);
              const localTime = localData?.updatedAt ? new Date(localData.updatedAt).getTime() : 0;
              const serverTime = json?.updatedAt ? new Date(json.updatedAt).getTime() : 0;

              // Only preserve local edits if they match the current seed schema AND are strictly newer than the server response
              if (localData?.cmsSeedVersion === CMS_SEED_VERSION && localTime > serverTime) {
                shouldApplyServer = false;
                setData(localData);
              }
            }
          } catch {
            // Ignore storage errors
          }
        }

        if (shouldApplyServer) {
          setData(json);
          if (typeof window !== "undefined") {
            try {
              localStorage.setItem("portfolio_cached_data", JSON.stringify(json));
              if (json.personalInfo?.heroVideoUrl) {
                localStorage.setItem("portfolio_hero_video", json.personalInfo.heroVideoUrl);
                document.cookie = `portfolio_hero_video=${encodeURIComponent(
                  json.personalInfo.heroVideoUrl
                )}; path=/; max-age=31536000; SameSite=Lax`;
              }
            } catch {
              // Ignore storage errors
            }
          }
        }
      }
    } catch {
      // Fallback silently to current state
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLatest();

    const handleCustomUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<PortfolioContentData>;
      if (customEvent.detail) {
        setData(customEvent.detail);
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem(
              "portfolio_cached_data",
              JSON.stringify(customEvent.detail)
            );
          } catch {
            // Ignore
          }
        }
      } else {
        fetchLatest();
      }
    };

    window.addEventListener("portfolio_data_updated", handleCustomUpdate);
    return () => {
      window.removeEventListener("portfolio_data_updated", handleCustomUpdate);
    };
  }, []);

  const updateLocalData = (newData: PortfolioContentData) => {
    const versioned = { ...newData, cmsSeedVersion: CMS_SEED_VERSION };
    setData(versioned);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("portfolio_cached_data", JSON.stringify(versioned));
      } catch {
        // Ignore
      }
      window.dispatchEvent(
        new CustomEvent("portfolio_data_updated", { detail: versioned })
      );
    }
  };

  return (
    <PortfolioContext.Provider
      value={{
        data,
        isLoading,
        refreshData: fetchLatest,
        updateLocalData,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => useContext(PortfolioContext);
