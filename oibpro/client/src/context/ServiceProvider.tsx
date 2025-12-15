import { createContext, ReactNode } from "react";
import { AuthService } from "../api/AuthService";
import { UserService } from "../api/UserService";

const services = {
  authService: new AuthService(),
  userService: new UserService(),
};

export const ServiceContext = createContext(services);

export function ServiceProvider({ children }: { children: ReactNode }) {
  return (
    <ServiceContext.Provider value={services}>
      {children}
    </ServiceContext.Provider>
  );
}
