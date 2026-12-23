import { createApiClient } from './apiClient.js'

// Calls to /api/admin with the saved admin email
export const adminApi = createApiClient({
  baseUrl: '/api/admin',
  emailHeader: 'x-admin-email',
  storageKey: 'adminEmail',
})
