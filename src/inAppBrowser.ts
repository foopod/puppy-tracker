/**
 * Facebook's in-app webview — shared by Messenger and the Facebook app — blocks
 * blob: downloads, so Export Data silently fails there. FBAN/FBAV are the iOS
 * markers, FB_IAB/FB4A the Android ones.
 */
export const isInAppBrowser = () =>
    /\bFBAN\/|\bFBAV\/|\bFB_IAB\/|\bFB4A\/|\bMessenger\b/i.test(navigator.userAgent);
