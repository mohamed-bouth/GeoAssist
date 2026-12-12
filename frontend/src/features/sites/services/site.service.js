import api from "../../../services/api.service";

export async function getMySites() {
  const response = await api.get("/api/sites");

  return response.data.data;
}
