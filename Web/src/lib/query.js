/**
 * Refetch when this page is opened again.
 * The first visit loads once. Cached data stays visible while the new request runs.
 */
export const freshOnVisit = { refetchOnMount: 'always' };
