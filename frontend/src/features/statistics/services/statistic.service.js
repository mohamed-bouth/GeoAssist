import api from "../../../services/api.service";

export async function getStatistics() {
  const response = await api.get("/api/statistics");
  return response.data.data;
}
