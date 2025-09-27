import http from "./httpPublic";

export function apiGetSymptoms() {
  return http.get("/trieuchung/");  // gọi đến http://127.0.0.1:8000/api/trieuchung/
}

export function apiGetDiseases() {
  return http.get("/benh/");        // http://127.0.0.1:8000/api/benh/
}

export { apiPredict } from "./predict";
