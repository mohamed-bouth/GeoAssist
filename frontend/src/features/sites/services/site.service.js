import api from "../../../services/api.service";

export async function getMySites() {
  const response = await api.get("/api/sites");

  return response.data.data;
}

export async function getSite(siteId) {
  const response = await api.get(`/api/sites/${siteId}`);

  return response.data.data;
}

export async function getSecteurByLocation(location) {
  const response = await api.post("/api/secteurs/locate", { location });

  return response.data.data;
}

export async function createSite(payload) {
  const response = await api.post("/api/sites", payload);

  return response.data.data;
}

export async function updateSite(siteId, payload) {
  const response = await api.patch(`/api/sites/${siteId}`, payload);

  return response.data.data;
}
