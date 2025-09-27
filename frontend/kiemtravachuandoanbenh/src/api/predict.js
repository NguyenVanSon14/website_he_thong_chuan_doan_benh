// src/api/predict.js
import http from "./http"; // Dùng client có Bearer token

export function apiPredict(input) {
  let payload = {
    trieu_chung: [],
    trieu_chung_ids: [],
  };

  if (Array.isArray(input)) {
    // Nếu input là mảng id
    payload.trieu_chung_ids = input;
  } else if (input?.symptomsText) {
    // Nếu truyền text
    payload.trieu_chung = input.symptomsText;
  } else if (input?.symptoms) {
    // Nếu truyền theo field symptoms (id)
    payload.trieu_chung_ids = input.symptoms;
  }

  return http.post("/du-doan/", payload);
}
