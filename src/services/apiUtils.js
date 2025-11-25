import { xanoRequest } from './xanoClient';

/**
 * Tries to execute an API request against a list of paths.
 * Useful when the exact API endpoint path is uncertain or might vary.
 * 
 * @param {string} basePath - The primary path to try first.
 * @param {string[]} altPaths - Array of alternative paths to try if the primary fails (typically with 404).
 * @param {string} method - HTTP method (GET, POST, PATCH, DELETE, etc.).
 * @param {object} body - Request body (optional).
 * @param {object} params - Query parameters (optional).
 * @param {string} kind - The 'kind' of request for xanoClient (default: 'api').
 * @returns {Promise<any>} - The response data from the first successful request.
 * @throws {Error} - The last error encountered if all paths fail.
 */
export async function tryRequest(basePath, altPaths = [], method = 'GET', body = undefined, params = {}, kind = 'api') {
  const paths = [basePath, ...altPaths];
  // Remove duplicates and empty strings
  const uniquePaths = [...new Set(paths)].filter(Boolean);
  
  let lastError;
  const query = new URLSearchParams(params).toString();

  for (const p of uniquePaths) {
    const url = `${p}${query ? `?${query}` : ''}`;
    try {
      // If method is GET, body should be undefined usually, but xanoRequest handles it.
      return await xanoRequest(url, { method, body, kind });
    } catch (err) {
      lastError = err;
      // Continue to next path if this one failed (assuming 404 or similar)
      // For critical errors (like 500), we might want to stop, but for now we try all.
    }
  }
  throw lastError;
}

/**
 * Helper to try requests against paths with ID replacement.
 * e.g. /orders/{id} or /orders?id={id}
 */
export async function tryRequestWithId(basePath, altPaths = [], id, method = 'GET', body = undefined, kind = 'api') {
    const paths = [basePath, ...altPaths];
    const uniquePaths = [...new Set(paths)].filter(Boolean);
    
    let lastError;
    for (const p of uniquePaths) {
        // Try path/{id}
        try {
            const url = `${p}/${id}`;
            return await xanoRequest(url, { method, body, kind });
        } catch (err) {
            lastError = err;
        }

        // Try path/{id_param} replacement if applicable (not implemented generically yet, usually path/id is standard)
    }
    throw lastError;
}
