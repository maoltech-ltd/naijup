// Admin rights come from the API (`is_admin`, true for Django staff/superusers),
// stored on sign-in. The server enforces them on every admin endpoint; this only
// decides what the UI shows. Admins signed in before this change need to sign in
// again for the flag to be set.
export function canAccessAdminReports(user?: { isAdmin?: boolean | Boolean } | null) {
  return Boolean(user?.isAdmin);
}
