const trimTrailingSlash = (url) => url.replace(/\/$/, "");

/**
 * Probes http(s) candidates until one responds like a VIDYA backend.
 * Returns normalized URL or null.
 */
export const verifyAndNormalizeServerUrl = async (rawInput) => {
  const ipAddress = rawInput.trim();
  if (!ipAddress) return null;

  const hasProtocol =
    ipAddress.startsWith("http://") || ipAddress.startsWith("https://");

  const urlsToTry = hasProtocol
    ? [ipAddress]
    : [`https://${ipAddress}`, `http://${ipAddress}`];

  for (const url of urlsToTry) {
    try {
      const response = await fetch(url, {
        method: "GET",
        signal: AbortSignal.timeout(5000),
      });

      if (response.ok || response.status === 200 || response.status === 403) {
        return trimTrailingSlash(url);
      }
    } catch (error) {
      console.log(`Failed to connect to ${url}:`, error);
    }
  }

  return null;
};