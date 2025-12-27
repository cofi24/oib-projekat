import { DispatchStrategy } from "./DispatchStrategy";

export const DistributionStrategy: DispatchStrategy = {
  maxPackagesPerRequest: 3,
  delayMs: 500,
};
