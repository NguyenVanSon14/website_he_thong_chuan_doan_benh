import http from './http';

// ===== Users (nếu bạn đang dùng) =====
export const apiAdminListUsers = () => http.get('/admin/users/');
export const apiAdminPromote   = (userId) => http.put(`/admin/users/${userId}/promote/`);
export const apiAdminDelete    = (userId) => http.delete(`/admin/users/${userId}/delete/`);

// ===== Diseases (ADMIN) =====
// GET  /api/admin/diseases/          -> { items: [...] }
export const apiAdminListDiseases = () => http.get('/admin/diseases/');
// POST /api/admin/diseases/create/   -> body { name, description }
export const apiCreateDisease     = (payload) => http.post('/admin/diseases/create/', payload);
// PUT  /api/admin/diseases/:id/      -> body { name, description }
export const apiUpdateDisease     = (id, payload) => http.put(`/admin/diseases/${id}/`, payload);
// DEL  /api/admin/diseases/:id/delete/
export const apiDeleteDisease     = (id) => http.delete(`/admin/diseases/${id}/delete/`);

// ===== Symptoms (ADMIN) =====
// GET  /api/admin/symptoms/          -> { items: [...] }
export const apiAdminListSymptoms = () => http.get('/admin/symptoms/');
// POST /api/admin/symptoms/create/   -> body { name }
export const apiCreateSymptom     = (payload) => http.post('/admin/symptoms/create/', payload);
// PUT  /api/admin/symptoms/:id/      -> body { name }
export const apiUpdateSymptom     = (id, payload) => http.put(`/admin/symptoms/${id}/`, payload);
// DEL  /api/admin/symptoms/:id/delete/
export const apiDeleteSymptom     = (id) => http.delete(`/admin/symptoms/${id}/delete/`);

// ===== Mapping =====
// GET  /api/admin/mapping/:disease_id/        -> { symptom_ids: [...] }
export const apiAdminGetMapping   = (diseaseId) => http.get(`/admin/mapping/${diseaseId}/`);
// POST /api/admin/mapping/:disease_id/set/    -> body { symptom_ids: [...] }
export const apiAdminSetMapping   = (diseaseId, ids) => http.post(`/admin/mapping/${diseaseId}/set/`, { symptom_ids: ids });
