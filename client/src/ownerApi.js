import { createApiClient } from './apiClient.js'

// Calls to /api/owner/<slug> with the owner's saved email (one per business)
export function ownerApi(slug) {
  return createApiClient({
    baseUrl: `/api/owner/${encodeURIComponent(slug)}`,
    emailHeader: 'x-owner-email',
    storageKey: `ownerEmail:${slug}`,
  })
}
