/**
 * Where the landing hands off.
 *
 * The product lives inside Telegram, so every conversion path on this page ends
 * at the Mini App. Replace these with the production bot handles before launch.
 */

/** Mini App entry. `t.me/<bot>/<app>` opens the Mini App directly. */
export const TG_MINIAPP = "https://t.me/prideclub_bot/club";

/** Public channel, used once in the footer. */
export const TG_CHANNEL = "https://t.me/prideclub";

/** The interface mockup shipped from this same project as a second entry. */
export const APP_MOCKUP = "/app.html?tab=today";

/**
 * One label per intent, used identically in the nav, the hero and the closing
 * band, so the page never offers two differently worded versions of the same
 * action.
 */
export const CTA_LABEL = "Вступить в клуб";
