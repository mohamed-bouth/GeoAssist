import api from "../../../services/api.service";

export async function getMyProfile() {
  const response = await api.get("/api/profiles/me");

  return response.data.data;
}
