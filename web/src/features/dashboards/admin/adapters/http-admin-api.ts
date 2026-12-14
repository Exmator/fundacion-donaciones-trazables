import type { AdminSessionDto } from '../../shared/dto/auth.dto';
import type { AdminApis } from '../ports';
import { UnauthorizedError, toQueryString, type HttpClient } from './http-client';

/** Implementación contra la API REST. Los endpoints están en docs/TABLEROS-INTEGRACION.md. */
export function createHttpAdminApis(http: HttpClient): AdminApis {
  const enc = encodeURIComponent;
  return {
    auth: {
      login: (credentials) => http.post('/admin/login', credentials),
      logout: () => http.post<void>('/admin/logout'),
      async getSession() {
        try {
          return await http.get<AdminSessionDto>('/admin/session');
        } catch (error) {
          if (error instanceof UnauthorizedError) return null;
          throw error;
        }
      },
    },
    donations: {
      list: (query = {}) =>
        http.get(`/admin/donations${toQueryString({ ...query })}`),
      assignProject: (donationId, projectId) =>
        http.put(`/admin/donations/${enc(donationId)}/project`, { projectId }),
      markReceived: (donationId) => http.post(`/admin/donations/${enc(donationId)}/received`),
      allocate: (donationId, allocation) =>
        http.post(`/admin/donations/${enc(donationId)}/allocations`, allocation),
      unconfirm: (donationId) => http.post(`/admin/donations/${enc(donationId)}/unconfirm`),
      reject: (donationId) => http.post(`/admin/donations/${enc(donationId)}/reject`),
      resendCertificate: (donationId) =>
        http.post(`/admin/donations/${enc(donationId)}/certificate/resend`),
      assignmentHistory: (donationId) => http.get(`/admin/donations/${enc(donationId)}/assignments`),
    },
    donors: {
      list: () => http.get('/admin/donors'),
      get: (documentId) => http.get(`/admin/donors/${enc(documentId)}`),
    },
    projects: {
      list: () => http.get('/admin/projects'),
      save: (input) =>
        input.id ? http.put(`/admin/projects/${enc(input.id)}`, input) : http.post('/admin/projects', input),
      setActive: (projectId, active) =>
        http.patch(`/admin/projects/${enc(projectId)}/active`, { active }),
      summarize: () => http.get('/admin/projects/summary'),
      summarizeAllocations: () => http.get('/admin/projects/summary'),
    },
  };
}
