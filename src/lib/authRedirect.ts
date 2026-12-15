export function getPostAuthDestination(
  role: string,
  requestedPath: string | null
): string {
  if (role === "admin") return "/admin";
  if (role === "donor") return "/donate";

  const applicationMatch = requestedPath?.match(
    /^\/beneficiary\/request\?resource_id=([1-9]\d*)$/
  );
  const resourceId = Number(applicationMatch?.[1]);

  if (Number.isSafeInteger(resourceId) && resourceId > 0) {
    return `/beneficiary/request?resource_id=${resourceId}`;
  }

  return "/beneficiary";
}
