# Chrome extension prototype

This is a manual feasibility probe for GOAL 1, not the production collector.

## What it does

- Runs only after the user opens the extension popup and presses Collect visible page.
- Reads DOM elements already rendered in the active x.com tab.
- Shows candidate profile fields, post IDs/URLs, timestamp, text, heuristic kind, and media references in the popup.
- Removes duplicate Post IDs from the displayed result.
- Does not scroll, call X endpoints directly, download media, store results, read cookies, or send collected content to another process.

The extension asks for activeTab and scripting permissions only. The first press must be made while the X tab is active. The selectors and type labels are hypotheses to verify against the current X page; a test passing on synthetic fixtures does not prove live X accuracy.

## Load in Chrome

1. Open chrome://extensions.
2. Turn on Developer mode.
3. Choose Load unpacked.
4. Select this folder: prototype/chrome-extension.
5. Open one of the test-account pages in the same Chrome profile that is already signed in to X.
6. Open the extension popup and press Collect visible page.
7. Check the displayed JSON and record only field-level pass/fail results. Do not paste real post text into GitHub.

If Chrome asks the user to sign in, sign in manually using the normal X page. The extension itself does not ask for credentials. If the page is unavailable, do not attempt to bypass the restriction; record the test as blocked or unavailable.

## Known limits

- It inspects rendered article elements only; it does not scroll to request older posts.
- It classifies post types from visible labels/DOM markers. Each result is marked heuristic.
- It returns media URL references only; it does not fetch media bytes.
- X page selectors may change without notice.
- The result is displayed in the extension popup and is not persisted.

