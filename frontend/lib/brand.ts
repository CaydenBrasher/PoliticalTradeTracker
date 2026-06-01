export const APP_NAME = "DisClosed";
export const APP_TAGLINE = "Track Congress & Insider Stock Trades";

export function pageTitle(page?: string) {
  return page ? `${page} — ${APP_NAME}` : `${APP_NAME} — ${APP_TAGLINE}`;
}
