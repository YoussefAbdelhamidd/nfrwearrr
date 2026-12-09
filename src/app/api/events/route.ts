import { ApiError, apiRequest, catalogBase } from "@/lib/api";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json({ message: "Invalid body" }, { status: 400 });
  }
  try {
    const { data } = await apiRequest(catalogBase(), "/events", { method: "POST", body });
    return Response.json(data);
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 502;
    const message = error instanceof Error ? error.message : "Event failed";
    return Response.json({ message }, { status });
  }
}
