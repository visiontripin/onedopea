# Changelog

## 2026-12-12
- Animated full-screen mobile cards in from the swipe direction and added a temporary animated hint explaining vertical swipe navigation.
- On mobile, render one edge-to-edge, full-viewport feed card at a time and advance exactly one post per vertical swipe; scale media to the live viewport with safe-area support, while preserving artwork autoplay and hash links.
- Added TikTok-style vertical swipe navigation between feed cards; touch scrolling is intercepted after the swipe threshold so one gesture advances exactly one post, while visible-post artwork playback remains unchanged.
- Restored TikTok-style artwork playback in the feed: the active, visible project cycles its images with a timed progress bar; offscreen projects pause, while the feed itself does not auto-scroll.
- Restored the previous Matrix mobile flow: 8-second autoplay, a “Подробнее” sheet with all project details, and per-slide glitch entrances with scrambled type-in; the separate feed keeps autoplay off, uses smaller project art, and reveals clipped captions on demand.
- Removed autoplay and auto-advance from the mobile Matrix feed; each slide now keeps its full project information, with a “Раскрыть полностью” control only when the description is clipped.
- Restored Matrix-style glitch-in effects when each mobile feed slide becomes active.
- Tightened the audio waveform bars and added a continuous progress-colored centerline so playback no longer shows empty gaps between peaks.
- Removed artwork from the ONEDOPEA finale and restored the old per-letter glyph-scramble animation; kept only Telegram and SoundCloud links.
- Reworked the audio waveform into a continuous full-track peak profile with stable peaks at rest and subtle playback-reactive motion, avoiding quiet/blank stretches while preserving progress tint and seeking.
- Rebuilt Matrix on mobile as a native TikTok-style vertical snap feed with animated project illustrations, eight-second autoplay, and a More bottom sheet that pauses autoplay for project details and links; restored ONEDOPEA as the final slide and stop point.
- Added a mobile TikTok-style Matrix portfolio: vertical project swipes, eight-second auto-advance with a pause/resume control, looping from the last project to the first, and hidden desktop-style arrows/dots on mobile. Reduced-motion preference disables auto-advance by default.
- Made post sharing a one-tap action: use the native share sheet on mobile, copy with visible feedback otherwise; links open the selected post directly.
- Added a heavily blurred, full-card backdrop from each post's own cover artwork.
- Regenerated the checked-in GitHub Pages export so published files include the mobile share control and artwork backdrops.
- Connected REPRISED tracks to local MP3 files and saved the embedded release artwork locally.
- Restored the static light post-card background and removed the full-card cover blur.
- Put the share action back inside the three-dot dropdown menu.
- Defer local MP3 fetching until playback starts and lazy-load SoundCloud embeds only near the viewport; removed automatic preloading of the following track.
- Removed the Amen EP card and SoundCloud-only audio posts; kept one SoundCloud destination on the REPRISED album and removed other public SoundCloud links.
