import { DispatchStrategy } from "./DispatchStrategy";

export const WarehouseStrategy: DispatchStrategy = {
  maxPackagesPerRequest: 1,
  delayMs: 2500,
};
