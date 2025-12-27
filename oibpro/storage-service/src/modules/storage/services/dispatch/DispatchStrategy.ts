export type UserRole = "manager" | "seller";

export interface DispatchStrategy {
  maxPackagesPerRequest: number;
  delayMs: number;
}