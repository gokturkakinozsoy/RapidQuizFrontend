import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ||
    "http://localhost:8000/api/v1",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

export function fetchCategories() {
  return api.get("/categories/").then((response) => response.data);
}

export function startSession(categorySlug) {
  return api
    .post("/sessions/start/", { category_slug: categorySlug })
    .then((response) => response.data);
}

export function submitAnswer(sessionId, payload) {
  return api
    .post(`/sessions/${sessionId}/answer/`, payload)
    .then((response) => response.data);
}

export function submitScore(sessionId, playerName) {
  return api
    .post(`/sessions/${sessionId}/submit-score/`, { player_name: playerName })
    .then((response) => response.data);
}

export function fetchScoreboard(categorySlug) {
  return api
    .get("/scoreboard/", {
      params: categorySlug ? { category: categorySlug } : {},
    })
    .then((response) => response.data);
}

export function getErrorMessage(error, fallback = "Bir hata oluştu.") {
  if (error?.response?.data) {
    const data = error.response.data;
    if (typeof data.detail === "string") return data.detail;
    if (typeof data === "object") {
      for (const value of Object.values(data)) {
        if (typeof value === "string") return value;
        if (Array.isArray(value) && typeof value[0] === "string") {
          return value[0];
        }
      }
    }
  }
  if (!error?.response) {
    return "Sunucuya ulaşılamadı. İnternet bağlantını kontrol edip tekrar dene.";
  }
  return fallback;
}
