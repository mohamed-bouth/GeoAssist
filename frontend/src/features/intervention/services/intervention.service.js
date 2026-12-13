import api from "../../../services/api.service";

export async function getMyInterventions() {
  const response = await api.get("/api/interventions");

  return response.data.data;
}
