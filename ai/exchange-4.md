--- 
id: 4 
date: 2026-12-06 
tool: bolt_ai
model: boltsb1
stage: planning v1
## PPrompt summary 
bug fix security problem
## Exact prompt  
Security (3 issues fixed)
Anyone could erase all reports (most serious). The daily cleanup function — the one that deletes reports older than 90 days — was publicly callable by any visitor. Someone could have triggered it manually and wiped every report instantly, not just expired ones. Fixed: it's now reserved for the automated daily job.
Loose permissions on the database. Visitor accounts could technically attempt to edit or delete reports and shelters (the site's rules blocked it, but the door was unlocked). Permissions are now narrowed to exactly what the site needs: view and add reports, view shelters. The database's security checker now reports zero findings.
Form validation was browser-only. Length limits on the description and contact fields were checked only in the form itself; a crafted request could have bypassed them. Validation now also happens where the data is stored, and optional location/address fields are length-limited (300 characters).
Bugs (2 fixed)
Search results flashing empty: while typing in the search bar, results briefly vanished and reappeared on each keystroke. Search now waits 300ms until you pause typing, which also avoids firing a request per character.
Search special characters: searching for text containing %, _ or \ could misbehave; these are now handled correctly.
Accessibility (fixed)
Search field is announced correctly to screen readers and uses the proper search input type (mobile keyboards show the right layout).
Filter buttons (All/Lost/Found) now announce their on/off state.
Error messages are announced when they appear.
Card photos have descriptive text alternatives (the report description) instead of empty ones.
Decorative icons and emoji are hidden from screen readers so they don't add noise; all buttons announce their purpose in the current language.
Maintainability (clean)
Build, type-check, and lint all pass; no unused code or dead files.
Translations are consistent across all three languages; no hardcoded user-facing text in components.
Photo uploads stay limited to 8 MB images, and photo links can't be manipulated from the form.
Nothing exploitable was found in the remaining classes I checked (no script injection paths, no secrets in the code, no URL manipulation risks, no session or redirect concerns since the app has no accounts).

Two things worth your attention that I did not change: shelter records still need real addresses and phone numbers from you, and the site currently has no spam protection — anyone can post unlimited anonymous reports. Both are fine to leave for now, but tell me when you want either addressed.## Output used  
fixing security problems 
## Problems found 
no
## Changes made 
fixing security problems
## Verification sources 
bolt