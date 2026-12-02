/** Site-wide settings. Values come from `.env` so they can change without code edits. */
const appStoreId = import.meta.env.VITE_APP_STORE_ID?.trim();

export const site = {
  appName: "Stride",
  /**
   * Direct link to Stride's App Store product page. Set VITE_APP_STORE_ID in `.env`
   * once the app is live; until then the link opens the App Store search for "Stride".
   */
  appStoreUrl: appStoreId
    ? `https://apps.apple.com/app/id${appStoreId}`
    : "https://apps.apple.com/us/iphone/search?term=Stride",
  author: { name: "Mark Babatunde", url: "https://markbabatunde.com", github: "https://github.com/mbabatunde" },
  repoUrl: "https://github.com/mbabatunde/stride-website",
} as const;
