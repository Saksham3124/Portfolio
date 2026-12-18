"use client";

import React, { createContext, useContext } from "react";
import type {PortfolioContentData} from "@/lib/portfolioModel"

interface PortfolioContextType {
  data: PortfolioContentData;
  isLoading: boolean;
  refreshData: () => Promise<void>;
  updateLocalData: (newData: PortfolioContentData) => void;
}

const PortfolioContext = createContext<PortfolioContextType>({
  data: {} as PortfolioContentData,
  isLoading: false,
  refreshData: async () => {},
  updateLocalData: () => {},
});

export const PortfolioProvider: React.FC<{
  children: React.ReactNode;
  initialData?: PortfolioContentData;
}> = ({ children, initialData }) => {
 const [data,set]=React.useState(initialData!);React.useEffect(()=>set(initialData!),[initialData]);return <PortfolioContext.Provider value={{data,isLoading:false,updateLocalData:set,refreshData:async()=>set(await (await fetch("/api/portfolio-data")).json())}}>{children}</PortfolioContext.Provider>
};
export const usePortfolio = () => useContext(PortfolioContext);
