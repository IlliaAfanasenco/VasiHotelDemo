/** Detail screens (a task, a chat, a report) take the whole phone screen. */
export function isDetailRoute(pathname: string): boolean {
  return /^\/(tasks|messages|reports)\/[^/]+/.test(pathname);
}
