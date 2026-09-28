import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type { AdminPlatformSettings } from "@/lib/api/types";

type ApiResponse<T> = {
  data?: T;
  error?: { message: string };
  message?: string;
};

async function readResponse<T>(response: Response) {
  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.data) {
    throw new Error(result.error?.message ?? "The settings request could not be completed.");
  }

  return { data: result.data, message: result.message };
}

export async function getPlatformSettings() {
  const response = await fetch(API_ENDPOINTS.frontend.settings, { cache: "no-store" });
  return (await readResponse<{ settings: AdminPlatformSettings }>(response)).data.settings;
}

export async function savePlatformSettings(
  settings: {
    signupBonusAmountUsd: number;
    signupBonusAsset: string | null;
    signupBonusEnabled: boolean;
  },
) {
  const response = await fetch(API_ENDPOINTS.frontend.settings, {
    body: JSON.stringify(settings),
    headers: { "Content-Type": "application/json" },
    method: "PATCH",
  });
  return readResponse<{ settings: AdminPlatformSettings }>(response);
}
