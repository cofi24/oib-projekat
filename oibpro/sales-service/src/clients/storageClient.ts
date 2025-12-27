import { env } from "../config/env";

/**
 * Poziva storage-service dispatch i vraća njegov JSON.
 */
export async function requestDispatchFromStorage(params: {
  warehouseId: number;
  countRequested: number;
  role: "seller" | "manager";
}) {
  const res = await fetch(`${env.storageUrl}/storage/packages/dispatch`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-user-role": params.role,
    },
    body: JSON.stringify({
      warehouseId: params.warehouseId,
      countRequested: params.countRequested,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Storage dispatch failed: ${res.status} ${text}`);
  }

  return await res.json();
}
