import { useContext } from "react";
import { ServiceContext } from "../context/ServiceProvider";

export function useServices() {
  return useContext(ServiceContext);
}
