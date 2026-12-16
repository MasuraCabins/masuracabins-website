// SITE_ENV=test → Testseite: nicht in Google aufnehmen, kein Tracking.
export default {
  test: process.env.SITE_ENV !== "live",
  buildYear: new Date().getFullYear(),
};
