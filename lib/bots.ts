// Search engines and link-preview bots. They never sign in and don't keep cookies,
// and they never get to use the AI features.
export const CRAWLER = /bot\b|bot\/|crawler|spider|slurp|facebookexternalhit|facebookcatalog|embedly|quora link preview|outbrain|pinterest|vkshare|w3c_validator|whatsapp|telegrambot|slackbot|discordbot|linkedinbot|redditbot|applebot|duckduckbot|bingpreview|yandex|baiduspider|semrush|ahrefs|lighthouse|chrome-lighthouse|google-inspectiontool|google-site-verification|googleother|storebot-google|feedfetcher/i;

/** True for crawlers, and for scripts that don't say what they are (real browsers always do). */
export const isBot = (userAgent: string | null) => !userAgent || CRAWLER.test(userAgent);
