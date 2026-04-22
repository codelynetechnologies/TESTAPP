function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function isRetriableError(error) {
  const statusCode = error?.response?.status;
  if (!statusCode) return true;
  return statusCode === 429 || statusCode >= 500;
}

export async function requestWithRetry(requestFn, { retries = 1, delayMs = 300 } = {}) {
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await requestFn();
    } catch (error) {
      lastError = error;
      const canRetry = attempt < retries && isRetriableError(error);
      if (!canRetry) {
        throw error;
      }
      await wait(delayMs * (attempt + 1));
    }
  }

  throw lastError;
}
