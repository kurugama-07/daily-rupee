const PREVIEW_HOST_SUFFIXES = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];
const PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const PROJECT_ID = "bee12b59-d55c-4a5c-af73-53ac905d034f";

export interface AppServiceWorkerEnvironment {
  isProduction: boolean;
  hostname: string;
  isFramed: boolean;
  search: string;
}

function matchesDomain(hostname: string, domain: string) {
  return hostname === domain || hostname.endsWith(`.${domain}`);
}

export function shouldRegisterAppServiceWorker({
  isProduction,
  hostname,
  isFramed,
  search,
}: AppServiceWorkerEnvironment) {
  const host = hostname.toLowerCase();
  const firstLabel = host.split(".")[0] ?? "";

  if (!isProduction || isFramed || new URLSearchParams(search).get("sw") === "off") return false;
  if (PREVIEW_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix)) && PREVIEW_LABEL.test(firstLabel)) return false;
  if (PREVIEW_HOST_SUFFIXES.some((suffix) => host === `project--${PROJECT_ID}-dev${suffix}`)) return false;
  if (matchesDomain(host, "lovableproject.com") || matchesDomain(host, "lovableproject-dev.com")) return false;
  if (matchesDomain(host, "beta.lovable.dev")) return false;

  return true;
}
