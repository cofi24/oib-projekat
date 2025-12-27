import { createContext, ReactNode } from "react";
import { AuthService } from "../api/AuthService";
import { UserService } from "../api/UserService";
import { AnalyticsDataService } from "../services/AnalyticsDataService";
import { AnalyticsPerformanceService } from "../services/AnalyticsPerformanceService";

const services = {
  authService: new AuthService(),
  userService: new UserService(),
  analyticsDataService: new AnalyticsDataService(),
  analyticsPerformanceService: new AnalyticsPerformanceService(),
};

export type Services = typeof services;
export const ServiceContext = createContext<Services>(services);

export function ServiceProvider({ children }: { children: ReactNode }) {
  return (
    <ServiceContext.Provider value={services}>
      {children}
    </ServiceContext.Provider>
  );
}
