import api from "../../../services/api.service";

export async function getMyInterventions() {
  const response = await api.get("/api/interventions");

  return response.data.data;
}

export async function createIntervention(payload) {
  const response = await api.post("/api/interventions", payload);

  return response.data.data;
}

export async function getInterventionDetails(interventionId) {
  const response = await api.get(`/api/interventions/${interventionId}`);
  const intervention = response.data.data;

  return intervention;
}

export async function addInterventionNote(interventionId, payload) {
  const response = await api.post(
    `/api/interventions/${interventionId}/notes`,
    payload
  );

  return response.data;
}
