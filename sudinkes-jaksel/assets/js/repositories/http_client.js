/**
 * HTTP Client dengan dukungan batas waktu (timeout) dan percobaan ulang (retry).
 */
export async function fetchJsonWithRetry(url, options = {}) {
  const timeoutMs = options.timeoutMs || 8000;
  const maxRetries = options.maxRetries !== undefined ? options.maxRetries : 2;
  let lastError = null;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const controller = new AbortController();
    const timerId = window.setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        method: "GET",
        headers: { Accept: "application/json" },
        signal: controller.signal
      });

      window.clearTimeout(timerId);

      if (!response.ok) {
        throw new Error(`HTTP_${response.status}`);
      }

      return await response.json();
    } catch (error) {
      window.clearTimeout(timerId);
      lastError = error;

      const isLastAttempt = attempt === maxRetries;
      if (isLastAttempt) {
        break;
      }

      await new Promise((resolve) => {
        window.setTimeout(resolve, 400 * (attempt + 1));
      });
    }
  }

  throw lastError;
}
