import {
  authenticatedAdminRequest,
  jsonProxyResponse,
} from "@/lib/api/authenticated-proxy";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

export async function GET(request: Request) {
  return jsonProxyResponse(
    await authenticatedAdminRequest(request, API_ENDPOINTS.backend.settings, {
      method: "GET",
    }),
  );
}

export async function PATCH(request: Request) {
  return jsonProxyResponse(
    await authenticatedAdminRequest(request, API_ENDPOINTS.backend.settings, {
      body: await request.text(),
      headers: { "Content-Type": "application/json" },
      method: "PATCH",
    }),
  );
}
