import api from "../../../services/api.service";

export async function getMyProfile() {
  const response = await api.get("/api/profiles/me");

  return response.data.data;
}

export async function updateLocation(payload) {
  const response = await api.patch("/api/technicians/me/location", payload);

  return response.data.data;
}

export async function updateAvailability(payload) {
  const response = await api.patch(
    "/api/technicians/me/availability",
    payload
  );

  return response.data.data;
}
