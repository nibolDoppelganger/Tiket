/**
 * API Service Layer
 * Wraps Google Apps Script JSON Web App API calls.
 */

const BASE_URL =
  import.meta.env.VITE_API_URL ||
  'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec';

/**
 * Core API caller.
 * Sends POST JSON with { action, ...params } and Authorization header.
 * @param {string} action - The backend action name.
 * @param {Object} params - Additional parameters merged into the body.
 * @returns {Promise<{success: boolean, data: any, error: string|null}>}
 */
export async function apiCall(action, params = {}) {
  try {
    const token = localStorage.getItem('auth_token');
    const headers = { 'Content-Type': 'text/plain' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(BASE_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify({ action, ...params }),
      redirect: 'follow',
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();

    if (result.success === false) {
      return {
        success: false,
        data: null,
        error: result.error || result.message || 'Unknown API error',
      };
    }

    return {
      success: true,
      data: result.data !== undefined ? result.data : result,
      error: null,
    };
  } catch (err) {
    console.error(`[API] ${action} failed:`, err);
    return {
      success: false,
      data: null,
      error: err.message || 'Network error',
    };
  }
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function login(username, password) {
  return apiCall('login', { username, password });
}

export async function logout() {
  return apiCall('logout');
}

export async function checkSession() {
  return apiCall('checkSession');
}

// ─── Tickets ─────────────────────────────────────────────────────────────────

export async function getTickets(filters = {}) {
  return apiCall('getTickets', filters);
}

export async function getTicket(ticketId) {
  return apiCall('getTicket', { ticketId });
}

export async function createTicket(ticketData) {
  return apiCall('createTicket', ticketData);
}

export async function updateTicketStatus(ticketId, status, note = '') {
  return apiCall('updateTicketStatus', { ticketId, status, note });
}

export async function deleteTicket(ticketId) {
  return apiCall('deleteTicket', { ticketId });
}

// ─── Responses ───────────────────────────────────────────────────────────────

export async function getResponses(ticketId) {
  return apiCall('getResponses', { ticketId });
}

export async function addResponse(ticketId, data) {
  return apiCall('addResponse', { ticketId, ...data });
}

// ─── Categories ──────────────────────────────────────────────────────────────

export async function getCategories() {
  return apiCall('getCategories');
}

export async function getSubCategories(categoryId) {
  return apiCall('getSubCategories', { categoryId });
}

export async function createCategory(categoryData) {
  return apiCall('createCategory', categoryData);
}

export async function updateCategory(categoryId, categoryData) {
  return apiCall('updateCategory', { categoryId, ...categoryData });
}

export async function deleteCategory(categoryId) {
  return apiCall('deleteCategory', { categoryId });
}

// ─── Category Admins ─────────────────────────────────────────────────────────

export async function getCategoryAdmins(categoryId) {
  return apiCall('getCategoryAdmins', { categoryId });
}

export async function addCategoryAdmin(categoryId, adminData) {
  return apiCall('addCategoryAdmin', { categoryId, ...adminData });
}

export async function updateCategoryAdmin(adminId, adminData) {
  return apiCall('updateCategoryAdmin', { adminId, ...adminData });
}

export async function removeCategoryAdmin(adminId) {
  return apiCall('removeCategoryAdmin', { adminId });
}

// ─── Ratings ─────────────────────────────────────────────────────────────────

export async function submitRating(ticketId, ratingData) {
  return apiCall('submitRating', { ticketId, ...ratingData });
}

export async function getRatingSummary(filters = {}) {
  return apiCall('getRatingSummary', filters);
}

// ─── Form Fields ─────────────────────────────────────────────────────────────

export async function getFormFields(categoryId) {
  return apiCall('getFormFields', { categoryId });
}

export async function getAllFormFields() {
  return apiCall('getAllFormFields');
}

export async function saveFormFields(categoryId, fields) {
  return apiCall('saveFormFields', { categoryId, fields });
}

export async function deleteFormField(fieldId) {
  return apiCall('deleteFormField', { fieldId });
}

// ─── Admin Management ────────────────────────────────────────────────────────

export async function getAdmins() {
  return apiCall('getAdmins');
}

export async function createAdmin(adminData) {
  return apiCall('createAdmin', adminData);
}

export async function updateAdmin(adminId, adminData) {
  return apiCall('updateAdmin', { adminId, ...adminData });
}

export async function deleteAdmin(adminId) {
  return apiCall('deleteAdmin', { adminId });
}

// ─── App Config ──────────────────────────────────────────────────────────────

export async function getAppConfig() {
  return apiCall('getAppConfig');
}

export async function updateAppConfig(configData) {
  return apiCall('updateAppConfig', configData);
}

// ─── Dashboard & Reports ─────────────────────────────────────────────────────

export async function exportTickets(filters = {}) {
  return apiCall('exportTickets', filters);
}

export async function getDashboardStats(filters = {}) {
  return apiCall('getDashboardStats', filters);
}

export async function getChartData(filters = {}) {
  return apiCall('getChartData', filters);
}

export async function getLobbyData() {
  return apiCall('getLobbyData');
}

// ─── SLA ─────────────────────────────────────────────────────────────────────

export async function getSLASettings() {
  return apiCall('getSLASettings');
}

export async function updateSLASettings(slaData) {
  return apiCall('updateSLASettings', slaData);
}

// ─── File Upload ─────────────────────────────────────────────────────────────

/**
 * Upload a file via base64 encoding.
 * @param {File} file - The File object to upload.
 * @param {Object} meta - Additional metadata (ticketId, etc).
 * @returns {Promise<{success: boolean, data: any, error: string|null}>}
 */
export async function uploadFile(file, meta = {}) {
  try {
    const token = localStorage.getItem('auth_token');

    const reader = new FileReader();
    const base64 = await new Promise((resolve, reject) => {
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const payload = {
      action: 'uploadFile',
      fileName: file.name,
      mimeType: file.type,
      fileData: base64,
      ...meta,
    };

    const headers = { 'Content-Type': 'text/plain' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(BASE_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      redirect: 'follow',
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();

    if (result.success === false) {
      return {
        success: false,
        data: null,
        error: result.error || result.message || 'Upload failed',
      };
    }

    return {
      success: true,
      data: result.data !== undefined ? result.data : result,
      error: null,
    };
  } catch (err) {
    console.error('[API] uploadFile failed:', err);
    return {
      success: false,
      data: null,
      error: err.message || 'Upload error',
    };
  }
}
