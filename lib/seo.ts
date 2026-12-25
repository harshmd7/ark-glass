export function getSiteUrl(): URL {
  const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const rawUrl =
    process.env.VERCEL_ENV === "preview"
      ? productionDomain || configuredUrl
      : configuredUrl || productionDomain;

  if (!rawUrl) return new URL("http://localhost:3000");
  return new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
}
