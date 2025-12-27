import { UserRole, DispatchStrategy } from "./DispatchStrategy";
import { DistributionStrategy } from "./DistributionStrategy";
import { WarehouseStrategy } from "./WarehouseStrategy";

export function getDispatchStrategy(role: UserRole): DispatchStrategy {
  if (role === "manager") return DistributionStrategy;
  return WarehouseStrategy;
}
