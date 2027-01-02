# Catholic Timeline — Changelog

Newest first. See `app-engineering-skill.md` for the format this follows going forward — a
short **Ask** (what Tom actually requested) separated from **Implementation** (the technical
how/why) — and for the rule that a version bump now touches exactly two places: the
`const APP_VERSION` line in `index.html`, and a new entry at the top of this file. The full
changelog text used to live as `index.html`'s entire header comment; as of v418 that content
lives here instead, with a short stub left in its place — see v418's own entry below for why
that stub is a few lines longer than a bare pointer.

Entries from v418 onward use the Ask/Implementation format below, one heading per version.
Everything from v417 and earlier is the original changelog exactly as it read in index.html's
header comment before this split — a single continuous running list rather than one heading
per version, with older entries folded in inline ("vNNN (unchanged): ...") once they'd aged
past needing full detail. Left as-is rather than retroactively restructured: rewriting old
entries into the new shape would mean guessing at context from sessions this one doesn't have
full visibility into, which risks misrepresenting decisions that were made for real reasons at
the time.

---

## v802 — 2027-01-01
Ask: make the gold section bars in search results stick and scroll away the same way as Recents, Favorites and Upcoming feast days.
Implementation: each search-results category is now wrapped like the Recents groups, so its bar stays pinned until one row is left, then leaves with that row and the next bar arrives.

## v801 — 2026-12-30
Ask: remove the "39 Words / Has Findings" text under the Proof button.
Implementation: the longest-sentence word count and proofread status line is gone from the Review Mode tools. The Audio button still refuses, with its explanation, when a sentence is over 40 words.

## v800 — 2026-12-30
Ask: at the end of a story, after the "pray for us" closing, the next story started too fast to press Listened.
Implementation: the next story now starts 5 seconds after the closing prayer ends, so the Listened button can be pressed first. If you open another story or press play again during those 5 seconds, nothing advances. (Hands-free mode keeps its own 5-second banner.)

## v799 — 2026-12-30
Ask: pressing the audio button after finding a pronunciation problem said "Queued" and nothing recorded until Run was tapped.
Implementation: with the free Kokoro voice, flagging an article for audio pronunciation or timing, and saving a new pronunciation or pause (which queues re-recordings), now start the recording job by themselves. A paid voice still waits for Run, so nothing spends credits as a side effect. Also: when a recording job is already running and ends before it picked up a newly queued task, the app now starts a new job for that task instead of leaving it queued.

## v798 — 2026-12-27
Ask: remove the "Add closing prayer to recorded saints" step from the list.
Implementation: it is gone from Add Task and from the Run service dropdown. New recordings already include the closing prayer. Nothing was queued for it; the code that ran it is left in place, unused.

## v797 — 2026-12-27
Ask: finished tasks should not show under All, only under Done; and finished tasks over a week old should be deleted.
Implementation: the All tab now hides finished tasks (done, approved, rejected); they are listed only under Done. The recording job (orchestrator) drops finished tasks last touched more than 7 days ago each time it starts, as its own small commit. Failed, queued, running and review tasks are never dropped.

## v796 — 2026-12-27
Ask: a red "Not saved to the site: the site has not applied the change after 2.5 minutes" appeared when the phone had been locked or in the background.
Implementation: the wait for the site to apply a save is now counted in time the page was really awake. When iOS freezes the page, the clock jump no longer counts as 2.5 minutes passing, and one last look at the site is always taken before giving up, so a change that was applied is never reported as not saved.

## v795 — 2026-12-27
Ask: a save showed a red box full of GitHub codes; show nothing until several tries fail, and then only plain words.
Implementation: this phone's writes to the site (save patches and the task list) now go one at a time through a single line, so the phone cannot collide with itself. Retries wait a random time and the task list tries 5 times, not 3. If every try fails, the owner sees one plain sentence ("GitHub was busy with another save... your edit is kept on this phone") and the raw GitHub text goes into the error log (kind SAVE_FAILED).

## v794 — 2026-12-26
Ask: a red "Not saved to the site: ... is at ... but expected ..." message appeared after changing voice settings.
Implementation: GitHub answers 409 when two writes to the branch land at the same moment; the patch upload treated that as a refusal. It now waits a moment and sends the same patch again, up to five tries, before showing anything. A patch that already landed on an earlier try is still recognised (422) and counts as saved.

## v793 — 2026-12-26
Ask: make the pauses Tom's real settings the defaults (read back from his recordings).
Implementation: the blank-phone defaults for the voice pauses are now 1200 ms after the name, 600 ms between sentences and 1200 ms before a new section (heading pause stays 500). The recording service's own fallbacks and the orchestrator's KOKORO_SENTENCE_PAUSE_MS match. Settings already saved on a phone are not touched.

## v792 — 2026-12-26
Ask: the voice setting was lost on the phone and a recording went to ElevenLabs by mistake; make the default Kokoro and keep a copy of the settings on the site.
Implementation: a phone with no saved voice settings now starts on kokoro:af_heart instead of the ElevenLabs voice. Voice & pacing settings are also saved in data.json (settings.audioGen) whenever they change, through the normal quick Publish, and a phone with nothing saved restores them from there when Manage opens. Settings saved on the phone still take priority.

## v791 — 2026-12-26
Ask: the jitter only shows in the installed app, where ?diag=1 can't be typed; need a way to see the numbers there.
Implementation: the diagnostic bar (v770) can now be switched on and off inside the app by tapping the version number in Settings (Check for updates) five times quickly; the choice is remembered on that phone. The bar also shows the longest gap between screen frames and how many frames took over 34 ms. Nothing else changed, and it is off for everyone by default.

## v790 — 2026-12-26
Ask: stage 2 of the single-writer plan: move the app's Publish onto patches.
Implementation: Publish now works out which fields changed since this phone last matched the site and saves them as one small patch file in patches/pending/ (split into several if large), instead of uploading the whole data.json. Plain content saves (the editor's Save, review actions, link saves, the Publish button) return as soon as the patch is sent, about a second, and the app keeps watching in the background; tasks and recordings wait until data.json really has the change before going on. If the site refuses the patch or does not apply it within 2.5 minutes, the edits stay on the phone, go out again at the next save, and the owner banner says why. Settings and Carlo links are sent only when they changed. The older whole-file path is still in the code behind PUBLISH_VIA_PATCHES.

## v789 — 2026-12-25
Ask: on small screens, when a search result name runs out of room, skip "St." and shorten "spelling?" to "sp?".
Implementation: in a search row that carries a tag, if the name is still too wide after the existing shortening, a leading "St."/"Sts." is left off the display first, then "spelling?" becomes "sp?". Only what is shown changes; the stored names do not.

## v788 — 2026-12-25
Ask: no error messages for end users at all; just log them for the owner.
Implementation: removed the on-screen audio notes ("retrying" and "Audio unavailable") that Review mode showed at the end of an article. A failed narration now only hides the play button and writes to the error log.

## v787 — 2026-12-25
Ask: no new Settings row; put the error count after Manage and the list on the Progress screen.
Implementation: removed the Issues row. With Owner Tools on, the Manage row reads "Manage · 2 errors" when anything is open, the Settings button keeps its red dot, and Manage → Progress opens with an Errors block (daily check results plus audio that failed on this phone).

## v786 — 2026-12-25
Ask: missing audio should only hide the play button; log it and show an indication in the app instead of messages or texts.
Implementation: a daily GitHub job (daily-issues-check) scans every story's audio and writes problems to issues-log.json. With Owner Tools on, Settings has an Issues row and the Settings button shows a red dot when anything is open. The Issues screen lists what the daily check found plus audio that failed to load on this phone. Visitors see nothing. The play button already hides on a missing file (v542/v488).

## v785 — 2026-12-24
Ask: single writer step 3 — refresh a stale phone, and show the data version next to the app version.
Implementation: the Settings version row reads v785.N, where N is version.json's rev. When the app comes back to the front it checks rev; if it moved, it downloads the new data and folds it in, keeping the same story objects so open screens keep working. It never refreshes while there are unsaved edits. Nothing bumps rev yet, so N stays 0 for now.

## v784 — 2026-12-24
Ask: say so where I press Save when there is no GitHub token on this device.
Implementation: when Publish cannot run (no token, or missing username/repository) or fails, a red banner at the top of the screen says so and what to do, above every panel. Tap it or wait 9 seconds to dismiss.

## v783 — 2026-12-24
Ask: the floating play button sat on top of the Settings menu; hide it while the menu is open.
Implementation: opening Settings adds a hamOpen class on the page; the play bar fades out while it is set and returns when Settings closes.

## v782 — 2026-12-24
Ask: single writer step 2 — publish only the fields this phone changed.
Implementation: Publish now compares each edited story to how it looked when the phone last matched GitHub, and lays only the changed fields over GitHub's current copy. Other fields (audio links, flags saved meanwhile by the recorder or other helpers) keep GitHub's values. New stories still go up whole. The session is updated only after the upload succeeds.

## v781 — 2026-12-24
Ask: start the single-writer work, test branch only.
Implementation: added version.json (a counter file nothing writes yet) and one DataReader module that loads the site content. It reads version.json when present, then data.json exactly as before. No visible change.

## v780 — 2026-12-24
Ask: remove sentence rewording everywhere.
Implementation: removed the Reword long sentences task (Add Task picker, model row), its review screen and Fixed sections filter, the auto-approve checkbox, and the Progress/Next-step wording. Recording is still blocked for any article with a sentence over 40 words; the message now says to shorten it in the editor. The 40-word counter itself is unchanged.

## v779 — 2026-12-24
Ask: Recents should show the last 5.
Implementation: the Recents section (search panel) lists 5 stories instead of 6.

## v778 — 2026-12-23
Ask: start the app at 2000 in Eucharistic Miracles, then move to the saint of the day, or to the 1900 Saints.
Implementation: the first-open-of-the-day sweep now always starts in the Eucharistic Miracles lane centred on year 2000 (it used to pick whichever end was farther from the saint). Then it glides to today's saint and opens the card, or, with no feast today, up to the Saints lane centred on 1900 (it used to find the busiest stretch of saints).

## v777 — 2026-12-23
Ask: animate the search box so the button appears after the box is fully sized.
Implementation: the box still widens in .28s; the Name / All text switch now stays invisible for .3s and then fades in over .22s (scale .94 to 1). Closing hides it at once. Skipped for reduced-motion.

## v776 — 2026-12-23
Ask: remove the "Keep typing..." line; just show "0 name matches found".
Implementation: the temporary Search results section now shows the same "0 name matches found" (or "0 matches found" in All text mode) row as a real empty search, in place of the hint.

## v775 — 2026-12-23
Ask: remove the stray line under the last result; use that gap above every category; add a temporary "Search results" section that goes away when results arrive.
Implementation: the gold divider is gone; 10px of plain gap now sits above every category header and every Recents / Favorites / feast group. New temporary "Search results" header (magnifier icon) with a hint line shows at the top while a query is too short (under 3 letters) or finds nothing; Recents / Favorites / feast days stay beneath it. Once results exist, the real category headers replace it.

## v774 — 2026-12-23
Ask: when typing in search, keep Recents / Favorites / feast days at the bottom with the results on top; add an icon next to each section word.
Implementation: renderRecent() split into appendRecentGroups() (builds the groups) + the old wrapper; runSearch() now appends those groups under the results (after a thin gold divider) instead of replacing them, including under the "0 matches" row. Section headers get small line icons: clock (Recents), heart (Favorites), calendar (Upcoming feast days) and each category's own timeline icon for result headers (Saints, Councils, ...). The result count and Name / All text switch still count only the real results.

## v773 — 2026-12-23
Ask: swiping the search list jitters on the first tries after typing new text, then frees up; new text resets it.
Implementation: the list's touchstart handler set overflow:hidden when the list looked short at that instant (it is still growing right after new results), and that stayed until the next touch, so a drag on a scrollable list fell through to the page. Removed that; touchmove already blocks drags that cannot scroll, using live sizes. (?diag=1 readout kept.)

## v772 — 2026-12-23
Ask: the ?diag=1 readout sat under the keyboard and could not be seen.
Implementation: readout moved to the top of the screen (below the status bar).

## v771 — 2026-12-23
Ask: remove the "Using an iPhone/Android phone? Show ... steps" link; the app should work out the phone type itself.
Implementation: removed the switch link and its CSS. The steps are chosen automatically (Android checked first via user agent and userAgentData, then iPhone/iPad browsers).

## v770 — 2026-12-23
Ask: the search-shift bug is still there on the phone after v769.
Implementation: no behavior change. Adds a live viewport readout at the bottom of the screen, shown only when the address ends in ?diag=1, so a recording shows the real visual-viewport offset, page scroll and header position at the moment the page shifts.

## v769 — 2026-12-23
Ask: (screen recording) with the keyboard up in All text results the page shifts and sticks until the keyboard is closed.
Implementation: removed the v765 position:fixed lock on html/body (pinning the document is a known cause of an iPhone page staying panned until the keyboard drops). Instead, touch drags that start on the search bar or the Name/All text pill are cancelled so they cannot pan the page; the results list keeps its own edge guard.

## v768 — 2026-12-23
Ask: a friend using the DuckDuckGo browser on Android saw iPhone install steps.
Implementation: Android is now also detected through navigator.userAgentData.platform (not only the user-agent text, which privacy browsers can sanitise). The Android steps add a note for DuckDuckGo: it only makes a home-screen shortcut, and Chrome > Install app gives the full app. The iPhone/Android switch link from v767 stays.

## v767 — 2026-12-23
Ask: a friend on Android was shown the iPhone install steps.
Implementation: the install-steps picker is now renderInstallSteps(kind) with installKind() checking Android first, and every set of steps ends with a one-tap link to the other phone's steps (Using an Android phone? / Using an iPhone?). Chrome on Android still gets the real one-tap install prompt when the browser offers it.

## v766 — 2026-12-23
Ask: remove Browser voice from Settings and from the code; fold Hands-free Pronunciation Check's related rows under a caret.
Implementation: Browser voice row, its CSS, the whole browser text-to-speech read-aloud fallback (voice picker, sentence cueing, stand-in player, initTts and callers) and the isTts branches are gone; recorded audio is untouched. The short spoken confirmation in the hands-free check keeps using the phone's own speech and is separate. Hands-free Pronunciation Check now has a caret like Offline Access: tapping the caret opens/closes Flagged Pronunciations and Next Unlistened Story (the switch still turns the check on/off). Manage stays on its own row.

## v765 — 2026-12-23
Ask: (test branch search-unify-test) page wobbles up and down a few px for about 1.5 s after tapping the search box (keyboard rising), repeatable; the tutorial hand's right edge looks cut off.
Implementation: html and body are position:fixed with overflow hidden so iOS has no document scroll to apply while the keyboard opens (the old scrollTo(0,0) correction ran after the page had already moved, which is what showed). Hand SVG viewBox widened with overflow visible so the right-hand stroke is not clipped; fingertip anchor unchanged.

## v764 — 2026-12-23
Ask: (1) pill back to plain Name / All text, row says '0 name matches found' + '97 all text matches'; instead of a glow the Name thumb slides 1/4 over and back after 2 s, repeating every 5 s. (2) Feast 'View all' walkthrough: search box slides shut without fading and faster, hand appears while it closes, then on the Saints panel it taps Name, swipes the list, taps All, and points at the next feast day. (3) First open of the day: sweep from the Eucharistic lane at the far end at normal link speed; with no feast, glide up to the busiest part of the Saints lane.
Implementation: scheduleModeCounts no longer writes labels; .nudge animates .sbarThumb (modeWiggle .5s) with a 4.5 s repeat while Name=0 and All text>0; runSaintsTutorial rewritten (parallel close/glide/hand, shared helpers moveTo/press, continues into the opened panel); welcomeStart()/welcomeToSaintsHotspot() and goToFeastOfDay no longer uses durationScale 2.4.

## v763 — 2026-12-23
Ask: counts at 3 characters like the list; the 'N all text matches' link moves left so its arrow points straight up at All text; arrow taller and thicker.
Implementation: scheduleModeCounts threshold 3; arrow svg 14x19 stroke 2.6; after render the link's right margin is set so the arrow centre sits under the centre of the All text segment.

## v762 — 2026-12-23
Ask: after 2 typed characters the switch reads e.g. '5 Names | 21 All text'; if Name has 0 but All text has hits, glow the whole switch once after a 2 s pause, then stop.
Implementation: scheduleModeCounts() (130 ms debounce, called from runSearch) counts name+alternate (or close-spelling) hits and all-text hits and writes them into the two segments; the 0-name case starts a 2 s timer that adds .nudge (one 1.9 s gold glow). Any further typing or mode change clears it.

## v761 — 2026-12-23
Ask: search box text in the same font as the white results; gold 'Search' when collapsed.
Implementation: #tlSearch uses the results' system-ui font at 16px in white; its placeholder is gold while the box is collapsed and the muted blue-grey once open.

## v760 — 2026-12-23
Ask: left-justify the alternate-name and 'spelling?' tags; alternates white; spelling? italic.
Implementation: in rows with a tag the name no longer stretches (flex 0 1 auto) so the tag follows it after a 6px space; alternates inherit the name's white; 'spelling?' is italic grey.

## v759 — 2026-12-22
Ask: remove the opening Name/All text pill animation (users don't like it); Saints Feast Day list went blank when scrolling across New Year.
Implementation: (1) v757's intro slide is removed entirely. (2) The Feast-order infinite-loop teleport no longer fires mid-fling: it waits until scrolling has been still 160 ms (iOS drops momentum and renders a blank list when scrollTop is set during a fling); only the very top/bottom 40px of the three copies force an immediate jump.

## v758 — 2026-12-22
Ask: switch slide should take half a second; 'spelling?' / alternate tags were being cut to '…' by long Eucharistic Miracle names.
Implementation: the intro slide to Name is .5s. Tags now sit outside .sname and never shrink; when the name is too long it first drops 'Eucharistic' (Miracle of/at …), then the whole prefix (just the place or person).

## v757 — 2026-12-22
Ask: when the search box opens, show All text selected until it is fully open, then slide slowly to Name so the last movement catches the eye.
Implementation: startModeIntro()/endModeIntro(): on open the Name|All text switch is drawn on All text (look only, real mode stays Name), after 520 ms the thumb glides to Name over 1 s. Tapping during the glide just settles on Name. Not shown when All text is really the mode, or with reduced motion.

## v756 — 2026-12-22
Ask: Name search should also match alternate names, and mark fuzzy matches.
Implementation: Name search now also matches each entry's alt names; an alt-only match shows the matching alternate(s) in parentheses after the name, e.g. 'St. Peter (Cephas)', only the ones that matched. Close-spelling/sound-alike results get a smaller, spaced 'spelling?' tag in the same grey as the all-text snippets.

## v755 — 2026-12-22
Ask: (test branch search-unify-test) a Name search with no hits gave a dead-end 'No matches' even when All text had plenty.
Implementation: the empty Name result now reads '0 matches found' (padded, not italic) on the left; if All text has hits, a tappable 'N all text matches ↑' sits on the right and flips the switch. Nothing changes on its own; if All text is also empty only the zero message shows.

## v754 — 2026-12-22
Ask: (test branch search-unify-test) fix the laptop/monitor/iPad problems found in the wide-screen audit.
Implementation: (1) In landscape/wide windows the main search box is hidden while a full-screen page (Manage, About, article) is open - it was floating over the Manage title. (2) About's X and Manage's title/X now sit on the same centered column as the text instead of the far screen corner (min-width 900px). (3) Manage's Delete/Save bar is limited to the same 900px column. (4) On short wide screens (height 900px or less) Manage's bottom tab bar and button bar are slimmer so the form shows more fields. (5) Opened search box capped at 400px in landscape too (was 520).

## v753 — 2026-12-22
Ask: (test branch search-unify-test) when the results list is just barely taller than its space above the keyboard, swiping it up made everything shake; swiping down was solid.
Implementation: (1) fitSearchList() ignores room changes under 8px and the visualViewport 'scroll' event no longer triggers a refit (iOS nudges the viewport during a drag, which resized the list, which nudged the page again). (2) A list overflowing by 4px or less is treated as not scrollable (overflow-y hidden for the touch). (3) The edge checks in the touchmove guard have a few px of tolerance. (4) .sresults has overscroll-behavior:contain so a drag at the end of the list cannot chain to the page.

## v752 — 2026-12-22
Ask: (test branch search-unify-test) the timeline scrolled far past the first and last entries into blank space (250 years each side, about 450+ px at normal zoom); keep just enough room so the AD 0 entries and the newest saints sit comfortably on screen.
Implementation: START is now 0 and END 2030; the B.C. era and the 250-year buffers are gone. yearToX/xToYear add a fixed pixel margin (PAD_L 130 px, PAD_R 90 px, enough to clear the sticky lane icon and label widths) so the margin no longer grows with zoom; totalWidth() and fitPpy() include it; the first and last era bands stretch to the canvas edges.

## v751 — 2026-12-22
Ask: (test branch search-unify-test) make the opened search box cap 400px instead of 560px.
Implementation: .searchwrap.open is min(100%, 400px) wide. Phones (about 378px) are unchanged; the landscape rule (max 520px) still applies there.

## v750 — 2026-12-22
Ask: (test branch search-unify-test) cap the opened search box width (about 560px) for iPad / wide screens.
Implementation: .searchwrap.open is min(100%, 400px) wide; left-aligned under the title. Phones (narrower than 560px) are unchanged; the landscape rule (max 520px) still applies there.

## v749 — 2026-12-22
Ask: (test branch search-unify-test) search panel order is Recents, Favorites, then Upcoming feast days (next 4 + a View all link). View all slowly closes the search box, glides the timeline so the Saints lane icon is mid-screen, shows a pointing hand tapping that icon (it presses in), then opens the Saints list on its Feast view, as a how-to for opening it.
Implementation: renderRecent() reordered, with a .sviewAll row; runSaintsTutorial() runs the sequence (cancel by tapping anywhere; skipped under prefers-reduced-motion, which just opens the list). searchClosing suppresses the keyboard refit while the box closes.

## v748 — 2026-12-22
Ask: (test branch search-unify-test) the Name / All text switch's gold and the list header bars were almost, but not exactly, the same color; make them identical (a little less yellow).
Implementation: .sbarThumb now uses the same gradient and inner light/shadow as .ssection / .srecentHead (#EBD89D to #CBB166).

## v747 — 2026-12-22
Ask: (test branch search-unify-test) every time the search box loses focus, the next tap should default to name search, not all text.
Implementation: the input's blur handler sets searchAllTextMode=false and refreshes the switch via syncModeUi(false), unless the blur was caused by tapping the Name / All text switch (searchModeTapAt within 800 ms) or focus is back in the box.

## v746 — 2026-12-22
Ask: (test branch search-unify-test) search list background should match the top of the search box; section headers stay sticky until one row of their group is left; a favorite shows only under Favorites, not also in Recents.
Implementation: .sresults background is now var(--navy-deep) (same as .sbox). renderRecent() wraps each section's header plus all rows but the last in .sgroup, and .srecentHead is position:sticky, so each header pins until one row remains and the next header follows with exactly one row between. Recents now skips any id that is in ct-favorites before taking the first 6.

## v745 — 2026-12-22
Ask: (test branch search-unify-test) restyle the search list's gold header bars to the look in Tom's reference screenshot: flatter, with a subtle light edge on top and soft shadow below.
Implementation: .ssection and .srecentHead (FEAST DAYS / RECENTS / FAVORITES and the category bars) now use a gentle #EBD89D to #CBB166 gradient, a 1px #F3EEDB top highlight and a soft bottom inner shadow instead of the old deep gold gradient.

## v744 — 2026-12-21
Ask: (test branch search-unify-test) remove the "Searching all text. Type a word to search every article, quote and fact." note that appeared under the box in All text mode with 1-2 letters typed.
Implementation: in runSearch() the all-text short-query branch now just closes the list (no hint row), the same as a short name search.

## v743 — 2026-12-21
Ask: (test branch search-unify-test) unclutter the list: no X on Recents rows, no heart on Favorites rows, and plain dates (Dec 23) instead of gold pills on the feast-day rows.
Implementation: entryRow() no longer draws a remove button (Recents and Favorites rows are icon | year | name); .recentRow is a 3-column grid. Feast rows show .sfeastDate (gold Cinzel text, "Today" or "Dec 23"). Un-favoriting is now done only from the heart on the card. removeRecentEntry() is left in place, unused.

## v742 — 2026-12-21
Ask: (test branch search-unify-test) Recents keeps 6. Above it, the next 4 saint feast days, each with the gold date pill (or "Today") in place of the icon and year. On a fresh launch with nothing visited, skip the Recents section. The heart and share icons also go at the top of the card, beside the feast-day pill.
Implementation: renderRecent() draws "Feast days" (upcomingFeasts(4): the next 4 distinct feast days of non-review saints from their "Feast day" facts, the most prominent saint (lowest tier) per day; pill reads "Today" when it is today), then "Recents" (6, header omitted when there are none), then "Favorites" (unchanged). Article header: topActsHtml() adds #artFavTop (heart) and #artShareTop (share) at the right end of .ahYearRow; the bottom heart and share rows remain. One delegated handler keeps every heart in step.

## v741 — 2026-12-21
Ask: (test branch search-unify-test) when the keyboard drops and the list grows, or comes up and it shrinks, the height must glide slowly like everything else, not jump.
Implementation: fitSearchList(box, animate) now glides #sResults between its old and new height with the same 0.6s cubic-bezier(.4,0,.2,1) the results list already uses (same searchHeightToken, so a new search or another keyboard change takes over cleanly). Keyboard / window resize events call it with animate=true (coalesced to one frame); drawing a list still sets the limit instantly. During a shrink the max-height is held at the old height until the glide ends.

## v740 — 2026-12-21
Ask: (test branch search-unify-test) Recents shows only the last 10. Below it, a Favorites section appears only if the visitor has tapped the heart on an article. The heart goes at the bottom of the article: "Add to favorites" with a heart that fills in.
Implementation: new device-local list ct-favorites ([{id, ts}], newest first; getFavs/isFav/toggleFav). Article end gets an .artFavRow (same heading-rule look as the Share row, placed just above it); a delegated click on #artBody toggles it and redraws the label/heart in place. renderRecent() now draws "Recents" (10 rows, each with an X) and, only when there is at least one favorite, a "Favorites" section (each row has a filled heart that un-favorites it). Favorites live on this device only (like Recents); nothing is sent anywhere.

## v739 — 2026-12-21
Ask: (test branch search-unify-test) dragging on the 7-item list made the whole page bounce (jitter) and showed a page scroll bar on the right.
Implementation: when the list has nothing to scroll (it fits), a finger drag on it used to chain to the page, which iOS rubber-banded while the keyboard-focus code kept snapping it back to the top. A non-passive touchmove handler on #sResults now cancels the drag when the list cannot scroll, and cancels it at the top/bottom edge of a list that can, so the drag never reaches the page.
Cache-bust note: none.

## v738 — 2026-12-21
Ask: (test branch search-unify-test) put the Name | All text switch back in the top right of the box (instead of the "By name" pill) and drop the "n found" count for now; line the years up in Recents like in the results; drop the "5 min ago" text from Recents.
Implementation: #sMode is the sliding Name | All text switch again, now pure CSS (two equal columns; the gold thumb translates 100% when .allOn), shown only while the box is open; #searchClear stays just left of it. setSearchCtl() no longer shows the count (kept dormant: flip SHOW_SEARCH_COUNT). Recents rows center the year vertically (the result rows' top-aligned year only works with their taller padding), and the "ago" text is gone (time is still used for sorting).

## v737 — 2026-12-21
Ask: (test branch search-unify-test) the search list must never run under the keyboard; with the keyboard down and many choices it should grow taller to show more.
Implementation: fitSearchList() sets #sResults max-height to the room between the bottom of the search box and the bottom of the VISIBLE area (visualViewport.offsetTop + height, which shrinks when the iPhone keyboard is up), minus 10px. It runs whenever the list is drawn and on visualViewport resize/scroll and window resize, so raising or dropping the keyboard re-fits the list at once. Replaces the fixed 50%-of-window height.

## v736 — 2026-12-21
Ask: (test branch search-unify-test) in Recents, put the category icon to the left of each entry, keep the newest on top, and give each row a small X to remove it.
Implementation: Recents rows (.sresult.recentRow) are a 4-column grid: category icon (ICONS[d.t]) | year | name + "ago" | X. removeRecentEntry(id) drops the story from ct-search-picks and ct-recent-cards. List is sorted by timestamp, newest first, one row per story.

## v735 — 2026-12-21
Ask: (test branch search-unify-test) the mode pill just flips "By name" / "All text" when tapped (down arrow, no menu); no tabs and no Favorites: the empty box shows one list called "Recents" of the places last searched or visited, and only the final story chosen from a search is stored (not the typed words); the clear X moves to the left of the pill.
Implementation: removed #sModeMenu, the .stabs bar and searchTab. renderPanel() now draws a "Recents" header (.srecentHead) and entry rows merged from ct-recent-cards (stories left) and a new ct-search-picks list (id + ts, written by pushPick() when a result row is tapped). Typed search terms are no longer saved (ct-recent-searches is left untouched, just unused). #searchClear now sits before #sMode in the box.

## v734 — 2026-12-21
Ask: (test branch search-unify-test) the Name / All text switch becomes a plain "Name ▾" pill with a small menu that explains each option; the empty box just says "Search"; the empty-box panel gets three tabs (Recent searches | Visited | Favorites); recent rows are the same height as result rows.
Implementation: #sMode pill + #sModeMenu replace the #sToggle slider (searchAllTextMode is still the single flag, so all-text logic is untouched; the mode now persists while the box is empty and a tapped recent sets it from its own "=" prefix). renderRecent() now draws renderPanel(): a sticky .stabs bar (gold gradient) and the list for searchTab. Visited reads ct-recent-cards (getRecentCards + getEntry); typing on Visited/Favorites filters that list (pill hidden, placeholder "Filter visited"). Favorites is a placeholder until stories get a star. Recent "=term" rows now show an "All text" tag, which is why "Alphonsus Liguori" appeared twice (one name search, one all-text search). .srecent row height matched to .sresult.

## v733 — 2026-12-21
Ask: (test branch search-unify-test) after typing a search and then scrolling the timeline, the search box shrank back with the count and Name/All text toggle crammed in and the typed word hidden.
Implementation: when the results list closes without the box being cleared (viewport scroll or a tap elsewhere calls closeSearchResults), the open-state sync in the search IIFE now also removes showCtl/showCount, so the collapsed box shows just the magnifier, the typed text and the X again, as before.

## v732 — 2026-12-21
Ask: unify the search box into a single line: search box, result count, Name / All text toggle and a clear X all on one row. Recent searches gets the gold gradient heading. TEST BRANCH ONLY (search-unify-test), not for main yet. Also: drop the tip panel; show a small bubble instead, only when someone types "Saint", "St." or "Eucharistic Miracle".
Implementation: the box is now .sbox (magnifier, input, count, toggle, X) inside .searchwrap, which grows to the full row width while focused or while its list shows (class open). The list hangs flush under the box (box loses its bottom rounding via hasList). The sticky count/toggle bar inside the dropdown is gone; setSearchCtl() drives the in-box count/toggle: hidden for recent searches and for short queries, toggle-only for the all-text hint, count + toggle for a results list. .srecentHead now uses the same gold gradient as .ssection. The old tip panel is replaced by #sTip, shown by updateSearchTip() only when the whole box text is Saint/St./Eucharistic Miracle in name mode; it fades after 4.5s or on any text change. The dome graphic fades out while search is open (body.searchOpen).

## v731 — 2026-12-21
Ask: URGENT follow-up — "That pill shape at the top, it was still showing." Also asked whether the red box/dashed lines/hands-free pron-check options had ever reached the public.
Implementation: v730 hid #pronReviewStrip, but that's the separate Flagged Pronunciations review-walk strip — the pill actually overlapping the masthead was #pronCheckOverlay's own instruction label (.pcLabel, the "tap to rewind / hold to flag" hint with the X exit button), which was still rendering. Added #pronCheckOverlay .pcLabel{display:none!important}. On the public-exposure question: no code change, since none was needed — Hands-free Pronunciation Check's own switch (#pronCheckRow) is CSS-gated on body.review-on, and Review Mode's own toggle row (#reviewModeRow) is only shown once manageUnlocked() is true, i.e. only after the private masthead 5-tap gesture; both pronCheckMode and reviewMode are plain localStorage flags scoped to one browser/device, never synced server-side, so the overlay/border/pill can only ever appear on a device where the owner personally unlocked and switched it on — it was never reachable by an ordinary visitor.

## v730 — 2026-12-21
Ask: URGENT, immediately following v729 — "Red box and dashed lines should never show. Nor the pill. Hide all that until further notice."
Implementation: three forced CSS overrides right after the existing rules — #pronCheckOverlay's border goes transparent, .pronExcludeRing is display:none, and #pronReviewStrip (the instruction pill) is display:none — regardless of pron-check-active/show/on state. Tap/hold/swipe gestures and the masthead unlock counter underneath are untouched; only the visuals are suppressed. A single clearly-marked block, easy to delete to bring them back later.

## v729 — 2026-12-21
Ask: URGENT — with Hands-free Pronunciation Check on, the masthead 5-tap owner unlock no longer works, so there's no way back into the menu to turn it off (the overlay's own small exit X is the only other way out, and it's currently hard to find/tap reliably — see the next entry).
Implementation: #pronCheckOverlay sits on top of the masthead and its pointerdown handler calls e.preventDefault() for its own tap/hold/swipe gestures — which, per the Pointer Events spec, suppresses the synthetic click a touch pointer would otherwise fire, so the h1's own click listener (the 5-tap counter) never ran while the overlay was active. The tap-counting logic was factored out into countTitleTap() and is now also called unconditionally at the top of pronCheckOverlayDown(), before anything else runs — so every tap on the masthead counts toward the 5-tap unlock whether or not Hands-free Pronunciation Check is on, restoring the only way back to the menu toggle that turns it off.

## v728 — 2026-12-21
Ask: when a story's narration ends while Hands-free Pronunciation Check is on, offer to go to the next story that hasn't had a full listening pass yet (5s auto-advance, "Go Now", or "Cancel" to leave hands-free mode entirely) instead of the plain silent auto-advance — and a way to see/start a pass directly from the menu, not only by landing on one via that banner.
Implementation: a new store, pron-listened-v1 ({entryId: timestamp}), tracks which narrated entries have had a complete pass — separate from the flagged/fixed pronunciation-spot stores. pronNarratedPool() walks the whole dataset chronologically (not filtered() — a listening pass is tracked project-wide, regardless of which region/type filters happen to be active) for every entry with audio; pronNextUnlistenedEntry(afterEntry) finds the next one after it that isn't marked listened, wrapping around the pool once. The recorded-audio 'ended' listener now branches: in hands-free mode it calls markPronListened() on the story that just finished and pronShowNextBanner() (the new #pronNextBanner pill, same shell as the review strip) instead of the plain v721 mediaNextStory({force:true}) — the banner counts down 5s then advances on its own (reusing seekAndPlayEntryAt, the same open-then-seek-and-play hand-off the review walk already uses for a jump to a non-adjacent entry), "Go Now" skips the wait, and "Cancel" calls setPronCheckMode(false) and does not advance. Every other case (hands-free mode off) keeps the exact v721 behavior. #pronNextBanner was added to the same outside-click exclusion list #pronCheckOverlay/#pronReviewStrip/etc. already needed in v726. A new "Next Unlistened Story" hamMenu row (pronGoToNextUnlistened) turns hands-free mode on if needed and jumps straight to the next unlistened entry from wherever the menu was opened; its remaining-count badge refreshes whenever the menu opens.

## v727 — 2026-12-21
Ask: a string of mid-drive refinements to Hands-free Pronunciation Check: block the phone's native long-press "Look Up" menu, which was firing instead of the hold-to-mark gesture; redesign the tap/hold target area to be the masthead itself (title + Vatican icon) rather than a fixed top-half band, so the search box and the menu button stay fully normal/live no matter where they sit on screen; add a swipe, either direction, that backs up to the start of whatever sentence is playing, with its own "bing" sound; and highlight the flagged word itself, right in the article text, like a yellow highlighter, so a marked spot is visible at a glance later.
Implementation: #pronCheckOverlay gained -webkit-touch-callout:none/user-select:none so a hold registers only as pronCheckMark(), never the browser's own text-selection menu. The overlay's rect is now computed live (layoutPronCheckTarget(), called whenever the overlay shows, on resize, and on orientationchange) from header's own bounding box unioned with #hamBtn's (since the mobile breakpoint floats the hamburger button past header's own edge) — then clipped with clip-path:polygon() (a hairline-bridge cutout rather than clip-path:path(), for older Safari/WebKit support) to exclude #hamBtn and .controls, each padded 12px, so taps there fall straight through to the real control underneath (clip-path excludes the clipped area from hit-testing, not just paint) — two dashed #pronExcludeRing outlines mark those two cutouts visually. pronCheckOverlayDown/Move/Up track the drag distance (PRON_SWIPE_MIN_PX=60, capped to a vertical ratio of 0.6 so a mostly-vertical drag doesn't count) and call the new pronCheckSwipeBack() — seeks to cueIndexForTime's current cue start via the existing sentence-sync machinery and plays a two-tone ascending "bing" (pronBeep 900Hz then 1300Hz) distinct from the tap's single tick and the undo's descending tone — instead of starting the hold timer or the tap/double-tap arbitration. For the highlight: pronGuessWords(t) now also returns which cue and which word-index window it guessed (cueIdx/w0/wc), addPronFlag() stores them on the flag, and the new pronHighlightFlagInDom()/pronHighlightWordsInEls() locate those words inside cueEls[cueIdx] (the same per-sentence elements the narration highlight already uses) via a TreeWalker and wrap them in <mark class="pronMarkedWord" data-ts="...">, styled as a yellow reverse-video block; pronHighlightAllFlagsInDom() re-applies every still-open flag's mark right after applyCueMarkup() runs, so marks from an earlier visit reappear on reopening the story, and removePronFlag() (undo, moved-to-Fixed, or deleted from the panel) unwraps the matching <mark> by its data-ts so only that one flag's highlight disappears.

## v726 — 2026-12-20
Ask: hitting Play then tapping the pronunciation-check overlay closed the whole story instead of backing up or flagging — and separately, the only visible sign of the tap area was the small instruction pill, so it wasn't clear how far the real target area actually extended; wants a thick red ring drawn right on its edges.
Implementation: the document-level "tap outside the open card closes it" click listener (the #article exclusion list a few hundred lines up) didn't know about #pronCheckOverlay/#pronReviewStrip/.pronFlagsPanel/#pfScrim — all body-level siblings of #article, not descendants — so every rewind-tap, hold-to-mark, or review-strip button press also read as "outside the card" and called closeArticle() mid-playback. Added them to that same exclusion list, next to #audioBottomBar/#imgLightbox/etc. Separately, #pronCheckOverlay now draws a 4px solid red border on all four of its own edges (box-sizing:border-box, same rect the tap/hold/double-tap gestures already use) so the real top-half target area is visible at a glance rather than inferred from the small pill alone.

## v725 — 2026-12-20
Ask: a visible way to turn off Hands-free Pronunciation Check without digging back into the menu, plus a double-tap to undo the most recent mark only — useful while driving, if a press-and-hold catches a word near the one actually meant rather than the right one, so it can be erased and re-approached.
Implementation: the overlay's top label gained a small X (#pronCheckExitBtn, pointer-events:auto against the label's own pointer-events:none) that calls setPronCheckMode(false); pronCheckOverlayDown/Up both skip it so tapping it never also registers as a rewind-tap or a hold-to-mark. A quick tap no longer acts immediately — pronCheckOverlayUp now holds it in pronTapPending for PRON_DOUBLE_TAP_MS (300ms) to see whether a second quick tap follows; if one does, pronCheckUndo() runs instead of two single taps. pronCheckMark() now stamps pronLastMarkedFlag {entryId, ts} on every new mark (addPronFlag() returns the flag it created); pronCheckUndo() removes exactly that flag, rewinds 5s, and plays a distinct descending two-tone sound — but only while still on the same story the mark was made in, so swiping or auto-advancing away first leaves it alone (a stray double-tap after that gets a flat "nothing to undo" clunk instead).

## v724 — 2026-12-20
Ask: a hands-free way to flag mispronunciations while driving and listening (no looking at the screen, no hunting for a small button), then review and fix them once parked — and keep a separate record of spots already fixed, so they can be found again and replayed to confirm the fix landed, since "which story, which spot" is easy to forget by the time the recording changes.
Implementation: Review Mode only (Menu toggle + overlay — see .pronCheckRow/.review-on gating). #pronCheckOverlay covers the top half of the screen while a recorded story plays: a quick tap calls mediaSeekBackward(3s) and resumes; a 550ms press-and-hold calls pronCheckMark(), which guesses the word(s) at that moment via cueIndexForTime()/cueWords() (a small window around the time's proportional position in the matching sentence cue), reads the guess back with speechSynthesis so a wrong guess is caught by ear, and saves {t, text} under localStorage pron-flags-v1, keyed by entry id. Menu → Flagged Pronunciations opens a two-tab panel (To Fix / Fixed); "Review All, in Order" and single-flag taps both call openPronReviewFlag(), which seeks (via the new shared seekAndPlayEntryAt(), reusing the pendingMediaAutoplay hand-off pattern for an entry that isn't already open) and plays from just before the flagged moment. Pressing Fixed moves the flag from pron-flags-v1 to pron-fixed-v1 (addPronFixed) rather than deleting it, then pronReviewAdvance() moves on to the next later flag in the SAME story if one remains, else the first flag of the next story in the queue (time-based lookup against the live, post-delete list, not a snapshot index) — not plain Next, which only skips.

## v723 — 2026-12-20
Ask: the steering-wheel "next" button works, but "previous" does nothing.
Implementation: no `previoustrack` action handler had ever been registered — only play/pause/seekbackward/nexttrack. Added one (mediaPrevStory), sharing the same next/prev navigation (mediaGoToNeighborStory, factored out of mediaNextStory) categoryNeighbor/navigateStory already use. Follows the same convention as the in-app section-skip buttons (audJumpSection): more than 3s into the current story restarts it; only near the very start does "previous" actually move to the previous entry.

## v722 — 2026-12-20
Ask: tall photos show up narrow on CarPlay's square artwork tile (same shape as the photo, just small); crop a square on the photo's focal point instead, since a square fills the tile the way an album cover does.
Implementation: squareArtworkDataUrl(d) reuses focalGet(d) — the same focal point set in Manage for the hero image, falling back to its 50%/38% default — to center a square crop (the shorter side) on an offscreen 512x512 canvas, cached per image+focal-point so it's only decoded once. updateMediaSessionMetadata() shows the plain photo immediately, then swaps in the cropped square once it's ready (token-guarded against a quick next/previous in between). A cross-origin photo host without CORS headers taints the canvas read — caught, and it falls back to the plain photo exactly as before.

## v721 — 2026-12-20
Ask: the steering-wheel "next" button works, but reaching the natural end of a narration just stops — it should carry on to the next story on its own, like a playlist.
Implementation: the recorded-audio `ended` listener now calls mediaNextStory({force:true}) — the same function the CarPlay/lock-screen next-track button calls — so both land on the same next-in-category entry and both auto-start its audio once loaded. mediaNextStory takes an opts.force to treat `ended` (where the just-finished audioEl already reads `paused`) as "was playing" for that purpose, instead of only inferring it from audioEl.paused.

## v720 — 2026-12-20
Ask: CarPlay (and lock-screen/Bluetooth) controls for a playing narration — play/pause, skip back a couple seconds, and a "next track" that moves to the next story with its own artwork.
Implementation: Media Session API, recorded audio only (TTS is reviewer-only, so nothing visitors see). updateMediaSessionMetadata() sets title/artist/album/artwork from the open entry, called from updateAudioBarPresence() so it tracks every card-state change. play/pause map straight to startAudioPlayback()/stopAudioPlaybackInPlace(); seekbackward jumps back 5s (MEDIA_SEEK_BACK_SEC) and keeps the sentence cursor/follow-scroll in sync, same as the section-skip buttons; nexttrack reuses categoryNeighbor(currentEntry, 1) — the same chronological neighbor swiping goes to — and if the car was actively playing, auto-starts the new entry's audio once it loads (pendingMediaAutoplay), otherwise just switches the picture without starting playback.

## v719 — 2026-12-20
Ask: year 1pt smaller; title not bold on name search.
Implementation: year 17.5px (was 18.5px). Title was already regular weight (400, set in v718) across both name and all-text search — no CSS rule makes it bold in either mode, so nothing changed there.

## v718 — 2026-12-20
Ask: tone the titles back (not bold, a little smaller), year a tad smaller, more room left of the year, and years right-justified so 2-, 3- and 4-digit years line up on their right edge.
Implementation: result title 16px at regular weight; year 18.5px (BC 13px), right-aligned in its column with a 2px right margin; column width is the widest year plus 10px, so the extra room is on the left.

## v717 — 2026-12-20
Ask: the Name | All text toggle's background should be the same dark blue as the bar behind it.
Implementation: .sbarToggle background is var(--navy-deep), same as .sbar.

## v716 — 2026-12-20
Ask: no tinted row on hover/selection; name-search rows use the same title font as all-text rows; smaller year with no extra space either side; searched word not bold (underline only).
Implementation: removed .sresult:hover and the .nameHit gold/glow styling. Year is 20px (BC 14px), and the column is the measured width of the widest visible year plus 4px, with a 10px gap to the title. The matched word inherits normal weight and keeps the gray underline.

## v715 — 2026-12-20
Ask: the year column follows the years on screen (2, 3, 4 digits) with equal room each side; a little more space before the title; bar background = search-box navy with a lighter blue toggle; darker gray snippet; heavier title; year 1pt bigger.
Implementation: updateYearCol() sets --yrW from the longest year among the visible rows on every scroll (grid column width eases over .28s), year centered with 8px each side and a 14px gap to the title. Snippets are still fitted at the widest column. Count bar uses --navy-deep, toggle track #1A2B5A. Snippet text #8F9BB5, title weight 500, year 23px.

## v714 — 2026-12-20
Ask: no "…" around the quoted text; quote starts and ends on whole words; searched word the same gray as the snippet (still bold, gray underline); less padding left of the year.
Implementation: snippets are cut at word boundaries with no ellipses; after the rows are in the DOM, any snippet wider than its line is trimmed word by word (from the end, then the start) while always keeping the matched word. The searched word inherits the snippet gray, and its underline uses the same color. The year column is only as wide as the longest year in the list, and the row's left padding is 4px.

## v713 — 2026-12-20
Ask: year bigger, right-justified and top-aligned in its cell so it sits closer to the name; less blank space on the left; snippet a softer gray.
Implementation: year 22px (BC 15px), right-aligned at the top of its cell; row left padding 16px to 6px and a tighter gap; snippet text #AEB9CF with the matched word kept white, bold and underlined.

## v712 — 2026-12-20
Ask: year in the card's font, a bit bigger, centered against a unified name + snippet block that never creeps under the number; searched word white (underline only).
Implementation: result rows are a two-column grid: a fixed year cell (Cinzel bold, 19px, vertically centered across both lines; BC years 14px) and a content cell with the name above the snippet. The matched word keeps the bold underline but is no longer yellow.

## v711 — 2026-12-20
Ask: no keyboard predictions, autocorrect off, Enter key says Search.
Implementation: Enter (the Search key) runs the search and closes the keyboard, leaving the results open. Search input gets autocorrect="off", autocapitalize="off", spellcheck="false", enterkeyhint="search", inputmode="search" (plus the existing autocomplete="off"). iOS decides whether the predictive bar is hidden; the Safari arrows/checkmark bar cannot be removed from a page.

## v710 — 2026-12-20
Ask: more contrast on the sticky category headers; match the era bands' gold gradient with chiseled lettering.
Implementation: .ssection now uses the .era gradient, inset bevel shadows, Cinzel bold caps in dark navy with a light highlight and dark cut under/over the letters.

## v709 — 2026-12-20
Ask: if a name is spelled very wrongly because the person is sounding it out, search by how it sounds.
Implementation: phoneticKey() reduces a word to a consonant skeleton with look-alike sounds merged (ph=f, c/k/q/hard g=k, soft c/z=s, ch/sh=x, d=t, v/w=f; vowels, h and y dropped). When a name search has no exact match, the close-match list is the spelling-based matches followed by any names whose skeleton matches within a small distance (exact skeleton ranks first). Still name-only, still shows "close matches".

## v708 — 2026-12-20
Ask: drop the category icon from each result; put the year in the freed left column; add a sticky section header (like the timeline's SAINTS band); keep the top bar fixed; open the dropdown slowly downward like it widens.
Implementation: removed the icon column from search rows (year now sits at the left edge). Results are grouped under sticky .ssection headers (Saints, Councils, Persecutions, Marian Apparitions, Eucharistic Miracles, Events) that stick just below the sticky count bar (--sbarH). Close-match results are now grouped too. The dropdown's height now glides (0.6s) from its old height to the new one, including opening from closed; width still glides on a mode switch.

## v707 — 2026-12-20
Ask: slower animation.
Implementation: toggle slide and dropdown width glide now take 0.5s (was 0.28s); text color fade 0.4s.

## v706 — 2026-12-20
Ask: animate the dropdown's resize between search modes, and slide the toggle's highlight.
Implementation: the gold highlight is now its own element (.sbarThumb) that slides between Name and All text (0.28s) from the previous mode's position, since the bar is rebuilt on every search. When the toggle is tapped, the dropdown's width glides from its old width to the new one (0.28s), then returns to auto. Typing alone never animates.

## v705 — 2026-12-20
Ask: make the "=" search underline exactly like the in-story find: thinner, rounded ends, subtle glow.
Implementation: .searchHit no longer paints its own bar. paintSearchHits() draws one .artFindBox overlay per line fragment of each hit, positioned the same way the in-story find places its boxes (3px tall, 2px radius, same glow), in a new #artSearchLayer. Repainted after the sheet settles and on resize; cleared when the hits are removed.

## v704 — 2026-12-20
Ask: results list needs a minimum width so the count has room beside the toggle; remove the "=" from the search box.
Implementation: .sresults min-width is now max(100%, 300px). All-text mode is a flag (searchAllTextMode) instead of a leading "=" in the box: typing "=" or tapping an old "=word" recent turns the flag on and strips the "=" from the box; the toggle flips the flag; emptying the box resets to name search. The yellow ring on the box still shows all-text mode.

## v703 — 2026-12-20
Ask: no "=" in recent searches; toggle on the left and count on the right; toggle less bright yellow, like the app's gold gradient buttons.
Implementation: recents display strips a leading "=" (stored term unchanged, so tapping one still reopens all-text mode). Results bar order swapped. Active toggle half uses the .rtBtn gold gradient (#E9CC7A to #C9A542, dark text).

## v702 — 2026-12-20
Ask: merge the count line and the switch row into one sticky bar: "N found" on the left, a toggle on the right.
Implementation: one sticky bar at the top of the results dropdown. Left: "N found". Right: a two-part pill, Name | All text, with the current mode filled yellow; tapping it flips the mode and re-runs the search with the keyboard kept up. Replaces the count line and the two switch rows.

## v701 — 2026-12-20
Ask: find close matches for misspelled names; tell people they need not type Saint, St. or Eucharistic Miracle.
Implementation: when a name search finds nothing exactly, entries whose name words are within 1 edit (2 for words of 8+ letters; a swapped pair counts as one) of every typed word are listed as "close matches", best first. A name search ignores "eucharistic" and "miracle(s)" (those entries are named for their place). While 1 or 2 letters are typed, where no results show yet, the dropdown shows a one-line tip. All-text search is unchanged.

## v700 — 2026-12-20
Ask: search by name is always the default and matches names only; alternate names (and everything else) belong to all-text search. A switch row at the top flips between the two.
Implementation: a plain search now matches only the entry's own name (nameOnlyFields); the old alternate-name match and the tag/description fallback pass are gone from it, and all-text search still covers alternate names, tags, facts and articles. All-text results start with a "← Search by name only" row, the mirror of the "Search all text" row. The mode is not remembered: every new search starts as a name search.

## v699 — 2026-12-20
Ask: a cleaner way into all-text search than a mode switch.
Implementation: no mode and no pill. A name search's results now start with a yellow row, Search all text for "word" →, right under the count. One tap re-runs the same words as an all-text ("=") search. Typing "=" by hand still works; the yellow ring shows while a "=" search is on. Removes the v697/v698 chevron, pill and mode setting.

## v698 — 2026-12-19
Ask: drop the chevron; show the mode pill as soon as the search box is touched, and hide it when the box loses focus.
Implementation: the pill ("SEARCH BY NAME" / "SEARCH ALL TEXT") shows while #tlSearch has focus (class `focused` on .searchwrap), with or without text. It is pressed without taking focus from the box. When unfocused the mode still shows through the yellow ring and the placeholder.

## v697 — 2026-12-19
Ask: replace the hidden space-bar / "=" way into global search with a visible switch.
Implementation: a gold chevron in front of the empty box toggles "Search by name" / "Search all text" (placeholder changes, ring turns yellow, chevron flips up). Once typing starts the chevron is replaced by a tappable pill on the box's top edge ("SEARCH BY NAME" / "SEARCH ALL TEXT") that switches the mode and re-runs the search. A hand-typed leading "=" still works; the v694 space-bar shortcut is removed. v696's page-reset change is kept (jitter confirmed gone).

## v696 — 2026-12-19
Ask: flicker on every letter typed in the search box (it was already present in v683, so not caused by the v684-v695 search changes).
Implementation: EXPERIMENT. The v620 "keep the page at the top while the search box has focus" code now looks only at the page's real scroll, not visualViewport.offsetTop, so it stops firing scrollTo()/scrollTop writes on every keystroke. If the flicker remains, revert this entry only.

## v695 — 2026-12-19
Ask: show that global search is on when the box starts with "=" (or space).
Implementation: .searchwrap gets class deepOn while the text starts with "="; the box gets a yellow ring and a small "GLOBAL SEARCH" tag on its top edge. A lone "=" shows a hint row instead of nothing, and the result count reads "N entries found · all article text".

## v694 — 2026-12-19
Ask: make a global ("=") search easy to start: space in an empty search box types "=", otherwise a normal space.
Implementation: beforeinput (plus a keydown fallback) on #tlSearch; when the box is empty a space is replaced by "=" and the search runs as if "=" had been typed.

## v693 — 2026-12-19
Ask: the "=" search underline should look like the in-story find's.
Implementation: `.searchHit` now draws the same 5px #fff07a bar just below the letters, with a soft glow beneath, instead of the thinner 3px bar.

## v692 — 2026-12-19
Ask: fit more entries in the search list: year first in gold bold without "AD"; one-line snippet with the word in bold yellow underline, no glow.
Implementation: rows are now `icon | year + name` with the "=" snippet on a single ellipsised line below; every searched word in the snippet is a <mark class="sMark"> (bold #FFE14D, 2px underline). The right-hand year column is gone. Row padding 10px -> 8px.

## v691 — 2026-12-19
Ask: the search dropdown shook the whole page on iPhone after the font-size change.
Implementation: best-guess hardening, not a confirmed fix. The dropdown keeps its own touch scrolling (overscroll contained, vertical pan only) so a finger on the list can't pan or zoom the page, and its height is capped to the space above the keyboard.

## v690 — 2026-12-19
Ask: the "=" search jump to the first word should glide as slowly as the end-of-story rise, not pop.
Implementation: the jump now uses the same duration formula and morphEase curve as the end-of-story rise, driven frame by frame; it stops if the reader touches the page.

## v689 — 2026-12-19
Ask: a "=" search popped up the small teaser, then expanded, and never reached the word.
Implementation: "=" results open the full article directly (skipping the teaser and any saved reading position), then jump once to the first hit after the sheet has landed.

## v688 — 2026-12-19
Ask: v687 made the screen vibrate on a "=" search open.
Implementation: the jump to the first hit now waits for the sheet's expand animation to finish and then scrolls once, instantly (no smooth scroll fighting the animation).

## v687 — 2026-12-19
Ask: "=" search opened the article but showed no highlight and didn't go to the first hit.
Implementation: keep the parsed query for the open article and re-apply the yellow underline after the audio sentence markup rebuilds the text; a "=" open now expands the peek sheet to full and scrolls the first hit into view (clamped to the visible screen).

## v686 — 2026-12-19

**Ask:**
- The recent searches text under the main search box is too small. Use a clean sans-serif, like the Feast Day panel.

**Implementation:**
- Search results are now 17px (was 14px), snippet and year 15px. Sizes were chosen as "bigger, not too big".
- The whole main search dropdown (`.sresults`) now uses the system sans-serif stack, so recent searches, results and the count line all match the Feast Day panel instead of the serif.
- Recent searches: rows 14px -> 18px white; "Recent searches" heading 11.5px -> 13.5px bold and lighter; clock icon 13px -> 16px; the remove button 26px -> 34px with a bigger X; row padding 8px -> 11px.
- Only the main search box dropdown changed. The Feast Day panel, Manage and the other recent-search lists keep their own styles.

## v685 — 2026-12-19

**Ask:**
- The "=" search also finds words in At a Glance, but they weren't underlined. Underline them too.

**Implementation:**
- `applySearchHighlight` now runs over each At a Glance label and value (`#artFactBox .factlabel, .factval`) as well as the story text, each as its own root so a phrase cannot match across two cells. The first hit in the story is still scrolled to; if the words matched only in At a Glance, it scrolls to that instead.
- Search itself is unchanged: `fieldsDeep` already included `d.facts`. Only the painting was missing.
- Not changed: the title, the Memorable Quote and the Sources list are searched but still not underlined, and the hold-the-year find (`artFind`) still covers only the title and story.

## v684 — 2026-12-19

**Ask:**
- Make the "=" search highlight words in yellow underline, like the search inside an article (hold the year), instead of the grey wash.
- Make the text in the search dropdown bigger and easier to read, in white.

**Implementation:**
- `.searchHit` (the "=" highlight in the opened article) is now the same glowing yellow underline as `.artFindBox`: a 3px #ffe14d bar under the word plus a soft glow, with `box-decoration-break: clone` so a word wrapping across lines keeps it.
- Search dropdown (`.sresult`): names 14px -> 16px white; match snippet 12.5px muted italic -> 14.5px near-white upright; year 12.5px -> 14px; count line 12px -> 14px; row padding 7px -> 10px.
- "=" results get a `deepHit` class so the snippet wraps under the name (up to 3 lines) instead of one clipped line. Normal name searches keep their one-line layout.
- Not verified on a device: the glow under the word and the 3-line snippet wrap were checked only as CSS, not seen on screen.

## v683 — 2026-12-18

**Ask:**
- In the pronunciation view, pick a pronunciation and hear it on the spot: play the whole sentence, or just the word, in the Kokoro voice. Owner-only test using a hosted Kokoro service.

**Implementation:**
- New "Hear it" row under "Will say:" in the pronunciation view (#lpHear). It appears only when a voice key is saved (Manage -> Pronunciation opinions -> Hear it voice), so visitors never see it.
- Sends the sentence (or the word alone) to OpenRouter or DeepInfra Kokoro (default voice am_adam), with the word wrapped as [word](/sounds/) from the box, like the recorder does. A checkbox turns the markup off to compare. The text sent is shown under the buttons.
- Audio is cached per text, so replaying costs nothing. An audio element is unlocked inside the tap so iOS allows playback after the network wait.
- Key, provider and voice are stored in localStorage 'tts-test' on this device only.
- Not verified: whether the hosted service honours the [word](/sounds/) markup or the am_adam voice; this page exists to find out.

## v682 — 2026-12-18

**Ask:**
- In the pronunciation view, tapping one of the suggested pronunciations only flashed light grey and gave no sign it was picked. The picked row should stay marked with a clear contrasting background.

**Implementation:**
- The opinions list never redrew after a tap, so its "in the box" marker stayed on the old row. `lpRenderOpinions` now keeps its `draw` function (`lpOpinionsRedraw`, with `lpOpinionsFor` as the phrase it belongs to) and `lpSpellUpdate` calls it, so the marker follows every change to the box: a tap on a row, typing, the stress arrows and the syllable pickers.
- The row that matches the box now has a solid light-green background, a thicker green border and a green bar on its left edge (`.lpOp.inBox`); the green "in the box" pill stays. Pressing a row still shows the grey flash, then the green takes over.

## v681 — 2026-12-17

**Ask:**
- The QR card showed the gold cross for a moment before the story's picture appeared.

**Implementation:**
- The picture starts loading when QR Code is tapped, and the card waits for it (at most 1.5 s in total). If it is still loading when the card opens, the arch is empty rather than showing the cross. The cross now appears only for a story with no picture and no facts, or when the picture fails.

## v680 — 2026-12-17

**Ask:**
- Drop the word "this" from the share lines.

**Implementation:**
- Both Settings share lines now read "Share app via", at the same text size as the other rows.

## v679 — 2026-12-17

**Ask:**
- Two permanent share lines in Settings instead of the chevron.

**Implementation:**
- Line 1: share icon, "Share this app via", white/blue-border Share Sheet button. Line 2: QR icon, "Share this app via", white/blue-border QR Code button. Chevron and drop-down removed.

## v678 — 2026-12-16

**Ask:**
- Also clear the old focal point when a replacement picture is approved through Task Automation.

**Implementation:**
- Approving an image (single, auto and recovery approvals) now clears the old and new picture's focal point, once per batch, and skips the commit when no point was set.

## v677 — 2026-12-16

**Ask:**
- When a picture is replaced with a different one, the old picture's focal point should not carry over.

**Implementation:**
- Pasting a replacement image now clears the story's focal point (on the device and in Images/focal-points.json), for both the old and new picture path. The new picture is centred until a point is set. Failure to clear is silent and does not block the paste.

## v676 — 2026-12-16

**Ask:**
- The small corner picture on a story card was tall (very tall pictures); it should stay cropped.

**Implementation:**
- The corner badge's box took the picture's own shape, so a 2.5:1 tall picture gave a 2.5:1 tall badge. The box is now never taller than 2:3 and the picture is cropped to fit, like the article's picture frame.

## v675 — 2026-12-16

**Ask:**
- After pasting a new image, the portrait article picture and the card thumbnail still showed the old one; full screen and landscape showed the new one.

**Implementation:**
- Real cause: the portrait picture is a long-lived element that only reloads when its src text changes, and a replaced image keeps the same file name. New entryImgUrl() adds ?r=<time> after any image replacement (paste, approve) so the hero, card thumbnail, QR card and landscape picture all reload. (v674's sw.js change is still useful but was not this bug.)

## v674 — 2026-12-16

**Ask:**
- After pasting a new image for a story (St. Matthias), the article and card still showed the old picture while the full-screen view showed the new one.

**Implementation:**
- Cause: a replaced image keeps the same file name, and the offline service worker answered images from its saved copy first (refreshing it only in the background), so the old picture showed until a later view. Fix is in sw.js (VERSION 2): images are now fresh-first, with the saved copy only as a fallback when offline or slower than 3 seconds. sw.js must be uploaded along with index.html.

## v673 — 2026-12-16

**Ask:**
- Settings share row was cramped. Make it "Share this App via" with a blue chevron that opens a line holding the QR Code and Share Sheet buttons. The QR card should not fade, and the screen beneath should not be dimmed while it leaves.

**Implementation:**
- Share row now matches the other rows (same font, tile, left alignment) with a chevron; tapping it opens a line with two blue buttons.
- QR card exit: the dim/blur layer is removed the moment the card starts to leave and nothing fades; the card only slides straight off. Dragging the card no longer fades the backdrop either.

## v672 — 2026-12-16

**Ask:**
- Settings: one line "Share this App" with white, thin-blue-bordered QR Code and Share Sheet buttons (like Font Size). QR card exit left a delay after the card left the screen before the backdrop finished fading.

**Implementation:**
- Share row is a single line with outlined pill buttons.
- The card now travels only far enough to clear the screen, so it reaches the edge at the end of the .85s exit instead of early; the backdrop fade runs the same time and curve, so both finish together.

## v671 — 2026-12-16

**Ask:**
- Settings share row: blue icon on the left, then "Share this app via" with underlined links QR Code or Share Sheet. QR card did not flick up/down (only sideways); exit slower.

**Implementation:**
- Row redone as requested.
- Up/down flicks were being claimed as scrolls by the card (touch-action); the card and its contents are now touch-action:none so vertical drags reach the flick handler.
- Exit slowed from .48s to .85s (card and backdrop).

## v670 — 2026-12-16

**Ask:**
- Settings should say "Share via" with two blue buttons: QR Code and Share Sheet.

**Implementation:**
- The single Share via QR Code row is now one "Share via" row with two blue pill buttons. QR Code opens the QR card as before. Share Sheet opens the iPhone share sheet: the open story's link if a story is open, otherwise https://catholictimeline.org/. Falls back to copying the link if sharing is unavailable.

## v669 — 2026-12-16

**Ask:**
- Single line around the QR picture; flick-away should be slower, non-fading, straight up or down only, at the Settings menu's exit speed.

**Implementation:**
- Removed the outer ring around the picture (one 2px gold border remains).
- The card now leaves straight up or straight down (by flick direction, default up), with no rotation and no fade of the card, using the Settings menu's .48s curve. Only the dim backdrop fades.

## v668 — 2026-12-16

**Ask:**
- The Share via QR Code card had a double border; use a single border the same thickness as the story cards.

**Implementation:**
- Removed the inner inset ring from the QR card. It now has one 1px gold border, the same as the story detail card.

## v667 — 2026-12-16

**Ask:**
- When an entry has no photo, the Share via QR Code pop-up should show the cream card style (name band plus feast day, born, died...) instead of the plain cross.

**Implementation:**
- A selected story with no picture (or one whose picture fails to load) now shows the same cream "prayer card" as the landscape article back (gold small-caps name band, then its Facts rows, plain text, cut off with a soft fade rather than scrolled) in the picture's place. The name is in the band, so the separate title is dropped. A story with no picture and no facts still gets the cross.
- The picture slot is sized from one variable (--shArtH) so the picture, cross and card always match.

## v666 — 2026-12-16

**Ask:**
- The Settings menu needs to swipe closed before the QR code card drops in.

**Implementation:**
- Tapping Settings -> Share now closes Settings first and waits for its slide-out to finish (about half a second) before the QR card drops in, instead of starting both at once. With Reduce Motion on there is no wait.

## v665 — 2026-12-16

**Ask:**
- Share via QR Code pop-up: a flick-away gesture in any direction. The page should animate in at a medium speed that slows down, coming from the top. On exit it flings away up, down, left or right depending on the swipe.

**Implementation:**
- Opening: the card drops in from the top and eases to a stop (about 0.6 s, decelerating), over a fading backdrop.
- Closing: drag the card anywhere; a long drag or a quick flick sends it flying off that way (rotating slightly) while the backdrop fades; a short slow drag springs back. The X, a tap on the dark area, and Esc still close it, flinging the card upward. Respects the phone's Reduce Motion setting (no animation).

## v664 — 2026-12-16

**Ask:**
- Share via QR Code pop-up: put the Catholic Timeline branding below the QR code with .org on the end, make the picture a bit bigger, remove the Close button so the page is shorter on small phones, and take out the "Scan to open" line.

**Implementation:**
- Branding line "CATHOLIC Timeline.org" (same two typefaces as the app title) now sits under the QR code and replaces the small address text. The picture is taller (up to 38% of the screen height) and the QR is capped by screen height too, so the card fits shorter phones.
- With no story open the big title is dropped too, since the branding line already names the app. Close button and the "Scan to open" line removed. The card still closes with the X, a tap outside it, or Esc.

## v663 — 2026-12-16

**Ask:**
- When no story is selected, the Share via QR Code pop-up should use the app icon, dressed up.

**Implementation:**
- With no story open the pop-up's arch now shows Images/icons/icon-512.jpg (the lit dome and cross) instead of the plain cross, with a fine gold outline around the frame. If the icon fails to load it falls back to the cross emblem. A selected story still shows its own picture.

## v662 — 2026-12-16

**Ask:**
- The Settings row should say "Share via QR Code".

**Implementation:**
- Renamed the Settings row from "Share" to "Share via QR Code". Nothing else changed.

## v661 — 2026-12-16

**Ask:**
- The Share QR code should follow the story: if a story is selected, show that story's QR code (St. Peter's for St. Peter); if none is, show the QR code for the general site. I do not need to make a picture; the app makes it.

**Implementation:**
- Settings -> Share now checks whether the article (or half-height teaser) is open. If so it uses currentEntry: the QR points at shareUrlFor(entry) (the same /s/<id> page the article Share button uses), and the pop-up shows that story's name and picture. If not, the QR points at https://catholictimeline.org/ and the pop-up shows a gold cross emblem instead of a picture.
- Replaces the fixed Blessed Virgin Mary target and the Images/share-mary.jpg idea from v660.

## v660 — 2026-12-15

**Ask:**
- Settings gets a Share option that pops up a nice graphic with a QR code linking to the Blessed Virgin Mary, with a close button.

**Implementation:**
- New Settings -> Share row opens a pop-up (#shareQrScrim): the picture Images/share-mary.jpg (falls back to Mary's article portrait if that file is missing), a live QR code, the link, and Close / X / tap-outside / Esc to dismiss.
- The QR points at shareUrlFor('the-blessed-virgin-mary-48'), i.e. https://catholictimeline.org/s/the-blessed-virgin-mary-48, the same share page the article Share button uses. Drawn in the page by a small built-in encoder (no library, no network): navy dots on cream with the full 3.5-module quiet zone, gold finder centers, error correction Q. Corners are only lightly rounded on purpose: heavier rounding stopped a QR reader from decoding it. Decoded back correctly in testing.

## v659 — 2026-12-14

**Ask:**
- New pictures are made tall (about 9:19.5, the shape of an iPhone screen) so full screen needs almost no zoom. The article page must still show every picture in the same shape as today, trimmed at the top and bottom, and the picture can still be moved with a finger in full screen.

**Implementation:**
- In the article, a picture taller than 2:3 (width/height under 0.66, which is what the new tall pictures are) is shown in a 2:3 frame with `object-fit: cover`, trimming the top and bottom and keeping the part around 38% from the top, where faces sit. The corner badge crops the same way, so nothing pops when the picture shrinks into the corner. Pictures that are 2:3 or wider are not touched (wide pasted pictures still show whole).
- Full-screen view is unchanged: it already fills the screen with the whole picture and can be panned and pinched.
- Needs the tall-picture versions of image-generate.mjs, image-finalize.mjs and Image_Generation.md to make tall pictures; this change is harmless without them.

## v658 — 2026-12-13

**Ask:**
- I typed my own scene idea under Neither and the new run did not get it.

**Implementation:**
- "Make new images" now reads the idea box and the "use exactly as typed" checkbox directly from the screen at the moment of the tap, instead of relying on a copy kept by typing events (phone dictation and autocorrect can change the text without firing one). The notes box was already read this way.
- After the tap, the status line says what was sent (for example: your idea, or a planner idea, or notes only), so a missing idea is visible immediately.

## v657 — 2026-12-13

**Ask:**
- After I pick a winner picture, the finishing pass should go out with the next run of any kind, without my queuing it as a separate batch, and without each pick firing its own run.

**Implementation:**
- scripts/orchestrator.mjs now treats `image-finalize` as a continuation: every run, whatever service it was started for, also finishes the queued finalize tasks (up to 20 per run, not counted in max_tasks). Nothing starts a run by itself.
- The Task Automation "Up next" line and the Run box's task counter now include those continuation tasks, so what they show matches what the run will do. Needs the new orchestrator.mjs in the repo to take effect; this part of the app is display only.

## v656 — 2026-12-13

**Ask:**
- Picture Review should show the scene text that produced each picture and some of the story, and "Neither" should let me pick another scene from a list or type my own idea, so a new try is really different.

**Implementation:**
- Picture Review now shows, under each candidate, the planned scene (title, emotion, description, camera, what in the article supports it, and a "plausible, not documented" flag when it is an inference). Older picture pairs made before the scene planner show a plain note instead.
- Above the picture: the entry's year, type and short description, what stands out about the saint, and a collapsible copy of the article.
- Neither opens a panel: tap one of the planner's other scene ideas, or type your own idea (optionally "use exactly as typed", which skips the planner). The new image-generate task carries `idea`, `useExact`, `avoid` (the scenes just rejected) and `notes`. Needs the scene-planner version of scripts/services/image-generate.mjs in the repo; without it the extra fields are ignored and the old behaviour remains.
- Winner with notes is unchanged in this version (the Fix box is the next piece).

## v655 — 2026-12-13

**Ask:**
- In Review Mode, pressing Listened moves on to the next story, but the pause icon flashed and the audio stopped; after that the Listen controls would not respond properly.

**Implementation:**
- Cause: the Listened button repaints its own label (listenedPaint) and then starts the next story, all inside the same tap. By the time that click bubbled up to the article, the tapped node had been replaced, and `e.target.closest('button')` on a detached node finds nothing, so the tap counted as a tap on the story text and tap-to-pause paused the audio that had just started.
- Fix: new `clickWasOnControl(e, selector)` checks the click's recorded path (composedPath) and treats a detached target as a control redrawing itself. Used by tap-to-pause, tap-the-peek-card-to-expand, and double-tap-to-play.

## v654 — 2026-12-13

**Ask:**
- When a lane (like Saints) is taller than the screen, new users don't realise more lanes are below. I want the next lane to poke up at the bottom edge and hold there while the tall lane scrolls past, then rise when the tall lane ends. No jitter, no big rewrite.

**Implementation:**
- Portrait only. A lane whose previous lane is taller than ~90% of the visible area is built inside `.peekWrap > .peekBox` (position:sticky, bottom-pinned, top ~100px showing: label, icon, first row). Pure CSS sticky, no scroll handler. The box carries its own copy of the grid lines and an opaque background.
- Fixed a page error ("imgExtFallback is not defined"): the hero logo's inline onerror could fire before the function existed. The attribute is guarded and the logo is re-checked once the function is defined.
- Each entry now carries `data-cy` (canvas-space top); centerAndFocus uses it instead of offsetTop, which is host-local inside the box.

## v653 — 2026-12-07

**Ask:**
- In portrait the picture does the Ken Burns drift; I want that in landscape too. And let me pinch to zoom and drag the picture around like full screen mode, without zooming the whole page.

**Implementation:**
- Landscape picture card: the <img> now sits inside a clipping frame (.artLandImg, same id/size/border/flip as before; the img is .artLandPic). The frame carries the flip, so tapping to turn the card over works as before.
- Drift: the picture runs the same slow zoom the portrait article photo uses (kenBurnsHero), skipped when the phone is set to reduce motion.
- Pinch and pan: one finger drags the picture anywhere, two fingers pinch (out until the whole picture fits, in to 5x). It is the full-screen viewer's logic on the card's own frame: the first touch adopts the drift's current zoom so nothing jumps, and 3 s after the last finger lifts it eases back to the normal framing and the drift restarts. Safari's own page pinch is blocked on the picture only.
- A drag or pinch no longer turns the card over when the finger lifts; a plain tap still does.
- A touch that starts on the landscape picture is no longer the article's drag-down-to-close gesture (that would fight panning). Close with the X or by dragging the header.
- Not tested on a phone. Portrait is untouched.

## v652 — 2026-12-07

**Ask:**
- When the app first opens with a card showing, tapping Search closes the card but gives no keyboard; I have to tap it a second time. Later it works. Mostly on a freshly opened app.

**Implementation:**
- Cause (from the screen recording plus the code, not reproduced on a device): a tap outside an open card closes the card, which re-lays out the timeline and fires a scroll event on the viewport. The viewport scroll handler (closeSearchResults) then hides the search dropdown AND blurs the box, so the keyboard drops the instant it was meant to appear. After the first open the card is usually already closed, so nothing scrolls and the first tap works.
- Fix: the search box records when it gained focus, and the viewport scroll handler ignores scrolls for 1.5 s after that. A tap anywhere outside, or a real scroll after that window, still dismisses the dropdown and keyboard exactly as before.
- Not tested on a phone. If the first tap still loses the keyboard, the next suspect is the 220 ms re-render on window resize.

## v651 — 2026-12-07

**Ask:**
- When I paste my own image, don't crop it. My phone is very tall and other people's screens are a different shape. Show the image at whatever width it needs, centered, running off the screen, never stretched, so full screen needs no zoom.

**Implementation:**
- Paste no longer crops to 2:3. The picture keeps its own proportions; only a very large one is scaled down so its long side is at most 2800 px (a smaller picture is never enlarged). Still saved as JPEG (quality 0.92) at the same Images/<folder>/<entry id>.jpg path.
- No display code changed: the full-screen view already fills the screen with the picture centered across (object-fit: cover, never stretched) and measures the picture's own width and height, so a tall or wide picture simply runs off the edges that do not fit. The corner badge also sizes itself from the picture's own shape.
- The paste box preview now shows the whole picture in its own shape, and the note under it reports the saved size.
- Not tested on a phone. Pictures already saved at 2:3 are unchanged.

## v650 — 2026-12-02

**Ask:**
- One more way to select: just the completed tasks, so I can clear them.

**Implementation:**
- New Done chip beside All / Queued / Running / Review: shows tasks whose status is done, approved or rejected (TK_FINISHED). With it selected, Clear shown (n) and Select act on those only.
- Not tested on a phone; five chips may be tight on a narrow screen.

## v649 — 2026-12-02

**Ask:**
- When I filter the Task list, "Clear all (n)" still counts and clears the full list. It should follow the filter. Better still: filter, uncheck the few I want to keep, then clear the rest.

**Implementation:**
- Clear now acts on what the list shows (status tab plus service filter), via tkRows(). The label follows: Clear all (n) with no filter, Clear shown (n) with a filter, Clear selected (n) in Select mode.
- New Select button beside it: rows get checkboxes, all checked; tap a row to uncheck/check it (it does not open the task in this mode); Clear selected removes only the checked ones. Done leaves Select mode. The confirm says how many tasks stay.
- Not tested on a phone.

## v648 — 2026-12-02

**Ask:**
- Sometimes I work directly with an image generator. Let me paste an image, have it formatted the standard way, and have the app use it right then. Trigger: press and hold the Image button at the end of the article.

**Implementation:**
- Review Mode, owner: press and hold (0.6 s) the Image button at the end of an article opens a box with Paste (clipboard), a press-and-hold paste area (fallback for iOS), and Choose photo. A tap on the button still queues image generation as before.
- The picture is centre-cropped to 2:3, resized to 1024 x 1536, saved as JPEG (quality 0.92) at Images/<folder>/<entry id>.jpg (the generator's own path and size), shown as a preview, and on Use image it is uploaded through the Contents API (overwriting an existing file), linked into entry.img, and published with one data.json commit; the article then redraws with it.
- Replacing an existing image keeps the same URL, so the site or browser cache may show the old picture for a few minutes. Not tested on a phone.

## v647 — 2026-11-30

**Ask:**
- Approving a final image takes a long time, and there are many to approve. Speed it up.

**Implementation:**
- Approve (tkResolveFinal) used to wait for a full data.json publish and a workLog.json save before showing the next image. It now updates the entry and task locally, opens the next image at once, and queues the work. tkFinalFlush() runs 1.5 s after the last approval and publishes every queued approval in one data.json commit and one workLog.json commit.
- If the publish fails, each queued task goes back to awaiting_review, the entry image is restored, and the status line says so. tkFinalReapply() puts pending approvals back after a poll reloads workLog.json.
- Closing the app within a few seconds of the last approval can lose it; the status line shows "publishing in the background" until it finishes. Not tested on a phone.

## v646 — 2026-11-29

**Ask:**
- In Review Mode the gold icons (not yet listened) and the white ones (listened) are hard to tell apart in some light. Make the not-yet-listened ones a solid dot inside a ring.

**Implementation:**
- Review Mode only (body.review-on): .ev:not(.listened) hides the category icon and draws a solid dot (::after, currentColor) inside the ring. Listened entries keep the normal white icon. Applies to every category. Outside Review Mode nothing changes.
- Not tested on a phone.

## v645 — 2026-11-29

**Ask:**
- Press and hold on the saint's name (especially the last name) just selects it; it does not bring up the pronunciation guide, and the name appears nowhere else in the story.

**Implementation:**
- The hold-to-pronounce (Review Mode, owner) only accepted story paragraphs and section headings (LP_TEXT_SEL = .artProse, #artStoryText .arth). The name at the top (.ahName) was not one of them, so iOS selected the word instead. .ahName is now accepted in the hold handler, in openLinkPicker (treated like a heading: no "Link to an entry" button), in lpBlockOf, and in the Android context-menu guard. It has the same no-select CSS as the story text.
- lpOccurrence() returns 0 when the held word is in the header name, so the pronunciation page picks the first occurrence rather than counting every use of the word in the story.
- Not tested on a phone. Still Review Mode and unlocked owner only.

## v644 — 2026-11-28

**Ask:**
- While images were being generated the run panel said "recording…".

**Implementation:**
- The run panel's wording was written for audio. New tkRunWords(type) gives the right words per task type: audio "recording… / recorded", image-generate "generating… / generated", image-finalize "refining… / refined", sentence-reword "rewording… / reworded", anything else "working… / done". The section heading follows too (Articles for audio, Images for image runs, otherwise Tasks). Each row now carries its task type; a mixed run falls back to the neutral words.
- Wording only; nothing about how a run works changed.

## v643 — 2026-11-28

**Ask:**
- Finalize-image tasks keep failing and I've spent over $12 on images.

**Implementation:**
- Read the real repo. Eight of the "failed" finalize tasks (Perpetua & Felicity, Cosmas & Damian, Sebastian, Lucy, Januarius, Marcellinus & Peter, Catherine of Alexandria, Cyprian) had in fact already succeeded and paid: their final refined JPEG is in Images/Saints, but entry.img was never set. image-finalize.mjs deletes the candidate files after a successful pass, so every later run of the same task failed with ENOENT reading the (deleted) candidate.
- New tkAutoRecoverFinalExists(), run from loadWorkLog after tkAutoRecoverFinalSafety(): an image-finalize task in error with ENOENT, whose final file Images/<folder>/<id>.jpg exists on the site (HEAD request), gets that file linked as the entry's image, one publish, and the task is marked done (decision "approve", usedExisting = true). Entries that already have an image are not touched.
- Not tested against the live site.

## v642 — 2026-11-26

**Ask:**
- Press and hold the year still selects it and does not pop up the search box (v639's fix did not help).

**Implementation:**
- The find box used to open only when the finger LIFTED after a 450 ms hold. On iPhone the system long-press (selection) can end the touch with pointercancel, so pointerup never arrived and nothing opened. It now opens on a timer while the finger is still down, so the box appears whether or not the lift is ever reported. The text field is focused (keyboard up) at the lift when one arrives; if the system swallowed the lift, the box is still there and one tap on it brings up the keyboard.
- Any selection that has started on the year is cleared when the box opens. v639's CSS no-select rules and selectionchange guard stay.
- Still Review Mode only (v583). If Review Mode is off, a hold on the year just selects it, as for any text.
- Not tested on a phone.

## v641 — 2026-11-26

**Ask:**
- The "=" deep search is where the two-letter Roman-numeral search is needed.

**Implementation:**
- "=IX" (also "=XI", "=IV" and so on) now works in the main timeline search and in Manage's Export search. It searches every field including the article text, case-sensitively and as a whole word, so "=IX" finds "Pius IX" in an article but not "six" or "Felix". The result line shows a snippet around the first real match. A pair without "=" still searches names only (v640).
- New romanSnippet(fields, pair) for that snippet (the old snippet finder is case-insensitive and could land on "six"). The Export list shows the plain snippet, without yellow highlighting, for such a search, because the highlighter ignores case.
- Not tested on a phone.

## v640 — 2026-11-26

**Ask:**
- In a search box, allow a two-character search only if it is an uppercase Roman numeral; make that search case sensitive.

**Implementation:**
- New isRomanPair(s): exactly two characters, all uppercase, forming a valid Roman numeral (II, IV, VI, IX, XI, XV, XX, XL, LX, XC and so on). The main timeline search (#tlSearch) still needs 3 characters, except for such a pair. A pair is matched case-sensitively and as a whole word against the entry name and its alternate names, so "IX" finds Pius IX but not "six", "Felix" or "ix". It does not apply to the "=" deep search.
- Find in this article (hold the year): the minimum was 2 characters of anything; it is now 3, except an uppercase Roman-numeral pair, which is matched case-sensitively. Longer searches are unchanged and still ignore case.
- Not changed: the other list filters (Saints panel, Browse, Manage entries, Export search, Pronunciation rules) have no minimum length and stay case-insensitive. Making every search case sensitive would stop "peter" finding "Peter", so I limited it to the Roman-numeral pair.
- Not tested on a phone.

## v639 — 2026-11-26

**Ask:**
- Pressing and holding the year no longer opens the find box; it selects the number.

**Implementation:**
- The hold handler (pointerdown/up on .ahYear, v583) was untouched, but .ahYear itself had no user-select rule, so iOS began a text selection at about the same moment as the 450 ms hold, which ends the press before pointerup. Added -webkit-user-select:none, user-select:none and -webkit-touch-callout:none to .review-on .ahYear (and the whole .ahYearRow in Review Mode), the same recipe the story text already uses for press-and-hold. Also clears any selection that does start on the year, and suppresses the tap highlight.
- Not tested on a phone.

## v638 — 2026-11-26

**Ask:**
- Change the Marian Apparition heading text to "Marian Messages".

**Implementation:**
- One string in llTitleFor(): m was "Heavenly Guidance", now "Marian Messages". Nothing else changed.
- Not tested on a phone.

## v637 — 2026-11-26

**Ask:**
- Use this curled Marian "M" (image supplied) for Heavenly Guidance instead of the cross-and-M drawing.

**Implementation:**
- Replaced the v636 line-art LL_MARY_M with a transparent gold PNG (128px, about 12 KB) made from the supplied image and embedded as a data URI, so no file needs uploading. llIconHtml() returns it as an img.llIcon for Marian Apparition entries. The timeline lane icon (the star) is unchanged.
- Not tested on a phone.

## v636 — 2026-11-26

**Ask:**
- Heavenly Guidance should use the fancy Mary "M".

**Implementation:**
- New LL_MARY_M inline SVG (a Latin cross above a serif-footed M with a base line, gold line art, drawn for this app). llIconHtml() returns it for Marian Apparition entries instead of the star. The timeline lane icon (ICONS.m, the star) is unchanged.
- Not tested on a phone.

## v635 — 2026-11-26

**Ask:**
- Give each category its own heading over the story instead of "Life & Legacy" everywhere.

**Implementation:**
- New llTitleFor(type) beside llIconHtml(). Titles: Saint "Life & Legacy"; Council "Into All Truth"; Persecution "Enduring Perseverance"; Marian Apparition "Heavenly Guidance"; Eucharistic Miracle "Faith Made Visible"; Event "Church in History". Any other type falls back to "Life & Legacy". Text is HTML-escaped; the CSS is unchanged.
- "Enduring Perseverance" is the longest and may wrap to two lines on a narrow phone; the heading row is a flex row, so it wraps rather than overflowing. Not tested on a phone.

## v634 — 2026-11-26

**Ask:**
- The Life & Legacy feather works for saints but not the other categories; they need another icon.

**Implementation:**
- The #llHead icon is now chosen by entry type. Saints (and anything without a matching icon) keep the feather image. Council, Persecution, Event, Marian Apparition and Eucharistic Miracle use the same gold line icons as their timeline lanes (the ICONS table), drawn inline at 34px in the heading's gold colour: temple, flame, Latin cross, star, host and chalice. New .llIcon.llSvg rule and a small llIconHtml(type) helper.
- The title text is still "Life & Legacy" for every type; changing it per category is a one-line edit.
- Not tested on a phone.

## v633 — 2026-11-25

**Ask:**
- All my finalize-image tasks failed (Perpetua & Felicity, Cosmas & Damian, Sebastian, Lucy, Januarius, Marcellinus & Peter, Catherine, Cyprian...). A waste of time; something is wrong with the image workflow.

**Implementation:**
- Every failed task is a martyr, the same pattern as the St. Pancras generate failure, so the likely cause is OpenAI's safety system refusing the high-quality pass (images/edits) on martyrdom imagery. The error text itself was not visible to me, so this is a diagnosis by pattern, not confirmed.
- New tkAutoRecoverFinalSafety(), run from loadWorkLog: an image-finalize task that failed with a safety refusal is not retried (the picture itself is what is refused). Instead the Winner you already chose (payload.candidatePath) is linked into the entry as its image, published once, and the task is marked done with decision "approve" and usedCandidate = true. Other kinds of finalize errors are left alone for a human.
- Cost of the fallback: the entry gets the candidate you picked, not the higher-quality refinement of it.
- Not tested against a real run.

## v632 — 2026-11-25

**Ask:**
- I get tons of the image-generation "rejected by the safety system (violence)" errors (martyrs).

**Implementation:**
- New tkAutoRetrySafety(), run from loadWorkLog: an image-generate task that failed with an OpenAI safety rejection (safety_violations / "rejected by the safety system") is requeued once, with a standing safety note added to its payload.notes (calm devotional portrait; no weapons, blood, wounds, torture or execution; a martyr is shown with the palm and a peaceful expression) and payload.safetyRetry = true. If the second try is also rejected it stays failed for a human. Tasks you retry by hand are untouched.
- Limit: this relies on image-generate.mjs passing payload.notes into the scene prompt (the Neither/regenerate path already does). The generator itself still fails both candidates when one is refused (Promise.all); that needs a change to scripts/services/image-generate.mjs, which I have not seen.
- Not tested against a real run.

## v631 — 2026-11-25

**Ask:**
- Pressing Winner sends the image around again (finalize, then a second review) and I ended up choosing the same image three times. Winner with no comments should be final. Only when I add comments for a rewrite should it come back for another look.

**Implementation:**
- Winner with an empty notes box now queues the image-finalize task with payload.autoApprove = true. When that task reaches awaiting_review, the new tkAutoApproveFinals() (run from loadWorkLog, so every poll of a Run and every open of the app) links its final image into the entry, publishes once, and marks the task done with decision "approve" and autoApproved. No second review screen.
- Winner WITH notes (a rewrite request) is unchanged: finalize uses the notes and the result comes back for review as before. Redo and Neither are unchanged.
- No change to scripts/services/image-finalize.mjs: it ignores the extra payload field. The picture still needs the app open once after the Actions run finishes (the same moment sentence-reword auto-approval happens).
- Not tested on a phone or against a real finalize run.

## v630 — 2026-11-25

**Ask:**
- The scroll back to the highlighted sentence is still jerky (screen recording attached).

**Implementation:**
- Measured the recording frame by frame (scroll displacement per frame, 120 Hz). The v629 glide accelerated smoothly for about 0.22 s, then stopped dead and the view crawled for ~5 s. Cause: the audio position updates every ~0.25 s and each update calls driveAudioFollow(); the next one found the sentence still off screen, started ensureActiveCueVisible()'s own slower animation, and that cancelled the glide (audioFollowToken++).
- New audioFollowBusyUntil: glideScrollTo() and animateFollowScroll() set it for their whole duration, and driveAudioFollow() returns early (unless forced by Play) until it passes. A touch clears it. Section-change scrolling gets the same protection.
- Not tested on a phone; judged from the recording only.

## v629 — 2026-11-25

**Ask:**
- After I scroll the story away by hand and let go, it scrolls back to the highlighted sentence slowly and choppily. Make it glide smoothly and place the highlighted white bar at the top of the screen.

**Implementation:**
- A manual scroll now sets audioFollowResume. When the 4 s hands-off window ends, the next follow tick calls resumeToActiveCue(): it glides so the active sentence's first line sits just under the sticky header (target worked out with predictSnapTarget, so the line snap has nothing left to correct), instead of only nudging when the sentence was off screen. Pressing Play or a new section still behave as before.
- glideScrollTo(): 0.45–0.95 s (was 0.7–1.8 s), eased in and out, time-based; it does nothing per frame except set scrollTop. The old animation also ran syncStickyBackdrops() and updateFly() every frame, on top of the scroll listeners that already update the white bar and the portrait on every scroll event, which is the likely cause of the choppiness. animateFollowScroll (section changes) no longer does either per frame; both run once at the end.
- A touch on the page now also cancels a glide in flight, so the finger always wins.
- Not tested on a phone: I could not measure the frame rate here.

## v628 — 2026-11-25

**Ask:**
- Undo the sticky Life & Legacy. Put the tapered line at the end of the Life & Legacy heading, on the same row, as in the design image. Leave the underline below the first story heading as it is.

**Implementation:**
- Removed the v627 sticky block: .llWrap/.llStick, llSync/llStuckH, the scroll listener, and the pinned-height terms in snapSafeTop and the audio follow-scroll. Back to v626's plain heading.
- The .llTaper line now sits in the same row after the title (flex: 1, 2px, gold fading to transparent) instead of on its own line under it. The first story heading's own underline is untouched.
- Not tested on a phone.

## v627 — 2026-11-25

**Ask:**
- Make Life & Legacy sticky when it gets to the top.

**Implementation:**
- Feather, title and taper line are now one #llHead block inside a new .llWrap that also holds #artStoryText, so it pins under the article's sticky header while the story scrolls and lets go where the story ends (Sources and the rest scroll normally). Its top offset is the sticky header's height (llSync, run from syncStickyBackdrops and on scroll).
- While pinned (.stuck) it paints the sheet's own gradient behind itself (--cardGrad / --cardH, offset by its top), like the header does, so text slides under it without showing through.
- Line-snap (snapSafeTop) and the audio follow-scroll now count the pinned block's height, so a sentence is not left hidden under it.
- Not tested on a phone.

## v626 — 2026-11-25

**Ask:**
- Forget the chevron and the collapse/button feature. Keep Life & Legacy as a plain section heading, with smaller text and a slightly smaller icon, ending in the tapered line like the one under the saint's name.

**Implementation:**
- Removed the chevron, the collapse handler, the .storyCollapsed styling and the audio-follow guard added in v623–v625. #llHead is now a plain div (feather, small-caps title) followed by a .llTaper line (gold fading to transparent, as under the name). Title 24px (was 32), icon 34px (was 44). Icon still loads Images/icons/life-legacy.png with the embedded copy as fallback.
- Not tested on a phone.

## v625 — 2026-11-25

**Ask:**
- Less space after "Life & Legacy". The last paragraph still showed when collapsed: it should collapse fully, animated, so the story is sucked into the section, the chevron flips, and the section turns a lighter blue with rounded corners, like a button. The title in small caps.

**Implementation:**
- Collapsing now hides the whole story (the keep-the-last-paragraph rule and .llLast are gone). #artStoryText animates its height to 0 and fades (.38 s); expanding animates back, then the inline height is cleared. The header gains a lighter-blue rounded panel while collapsed; the chevron already rotates.
- Title uses font-variant: small-caps. Gap below the header cut: the first story heading's top margin is 8px (was 26px) and the header's bottom margin is 0.
- Still a <button>; audio keeps playing; follow-scroll still pauses while collapsed. Not tested on a phone.

## v624 — 2026-11-25

**Ask:**
- The feather icon is already in the repo; use it.

**Implementation:**
- The Life & Legacy header now loads Images/icons/life-legacy.png. If that file is missing or fails to load, it falls back to the copy embedded in the page (LL_ICON), so the header never shows a broken image. Nothing else changed from v623.
- Not tested on a phone.

## v623 — 2026-11-25

**Ask:**
- Add the golden feather and the words "Life & Legacy" above the story, like the design (no trailing line). A chevron collapses the story down to its last paragraph; Sources & Further Reading stays as it is. If audio is playing, it keeps playing.

**Implementation:**
- New #llHead button (feather icon embedded as a data URI, so no file needs uploading; title-case serif; chevron on the right) placed right before #artStoryText, only when the article has story sections. Collapsing toggles .storyCollapsed on #artStoryText and marks the last paragraph .llLast; CSS hides every other heading and paragraph. Nothing is re-rendered, so audio and its sentence highlighting are untouched. It is a <button>, so the tap-to-pause and article-swipe handlers already ignore it.
- driveAudioFollow() returns early while collapsed (its scroll targets would be hidden headings).
- Expanded by default each time an article opens. Not tested on a phone. node --check and the tag/brace checkers only.

## v622 — 2026-11-24

**Ask:**
- Press and hold must open the pronunciation dialog on ANY word, including a linked word (the hold used to follow the link). A quick tap still follows the link.
- The dialog gets a word strip (previous / current / next word) that moves word by word by swipe or arrow buttons, expand and shrink controls on each side, and the surrounding sentence with the picked words highlighted. It never changes articles or follows a link.
- Dragging the text-selection handles must stop triggering the next/previous-article swipe.

**Implementation:**
- Picker text is now the whole paragraph (text nodes joined; <br> and block edges act as hard breaks), so words can be stepped and phrases grown across links and bold text. lpState is { block, text, segs, tokens, lo, hi }; lpAnchor() maps the start back to a text node for the Link-to-an-entry path and the occurrence counts.
- Hold: the "a, .entrylink" exclusion is gone from the hold handler; the click that ends a hold is swallowed until the finger lifts (it was a fixed 900 ms window, too short for a long hold on a link). Link-to-an-entry is hidden for words inside a link, and refused for a phrase that crosses a link or bold edge.
- Strip: #lpGlass (swipe, 38 px per word, vertical drags ignored), #lpPrev/#lpNext, tap a neighbour word to step; #lpLShrink/#lpLGrow/#lpRShrink/#lpRGrow; #lpContext. Growing never crosses a paragraph or line break. Saving is untouched: the rule text is still lpCleanPhrase(lpCurrentPhrase()).
- Swipe guard (article touchstart/touchmove/touchend): ignored while any text is selected (checked at start, during the move and at the end, since a long-press selection and the handle drag are one touch), while the picker is open, and unless the move is at least twice as wide as tall (was 1.5).
- Not tested on a phone. node --check and the tag/brace checkers only.

## v621 — 2026-11-23

**Ask:**
- I'm done with the "Sentence sync" line at the top of an article. That was solved a while ago. Remove it.

**Implementation:**
- Removed the #apCueStatus line from the article player and its .apCueStatus CSS. wireSentenceCues() still runs unchanged; its status messages now go to console.debug only.
- Not tested on a phone. node --check and the tag/brace checkers only.

## v620 — 2026-11-21

**Ask:**
- Search is hard to use on my iPhone. I tap the search box and start typing, then look up and see nothing typed; I have to tap twice to get it ready to type.

**Implementation:**
- From the screen recording (iPhone): the first tap opens the keyboard and the recent list but no caret (a second tap gives the Paste/AutoFill bubble, then typing works). A moment after the first letter the whole page is scrolled up so the header and search box are off the top of the screen while the keyboard stays up, so the typing cannot be seen. The box comes back when the results list appears.
- Cause of the page scroll is not confirmed: I could not reproduce iOS keyboard behaviour here. The page itself (body, overflow hidden) is being scrolled by Safari; the fix below holds it at the top while the search box has focus.
- Fix 1: while #tlSearch is focused, any page scroll or visual-viewport shift is put back to 0,0 (on scroll, visualViewport scroll/resize, and a few timed checks after focus).
- Fix 2: focusing the empty box now only draws the recent list; it no longer redraws the whole timeline (render()) in the same moment the keyboard opens. The same applies to the first one or two letters, where nothing changes on the timeline anyway. The timeline is redrawn only when highlights actually change.
- Not tested on a phone. If the first tap still needs a second, tell me what the box shows.

## v619 — 2026-11-21

**Ask:**
- Fixed how IX sounds, but many already-recorded articles contain it. Give me back a way to queue every article that has a given word in it, so they can all be re-recorded.

**Implementation:**
- Add Task, Record audio: new box "Re-record every recorded article containing this word" (#tkWordFix). Type a word (e.g. IX) and the list becomes every article that already has a recording and whose spoken text (the saint's name, section headings and bodies) contains that exact word, matched whole-word and case-sensitive the same way the pronunciation rules are. It ignores the audioPron stamp, so articles re-recorded after earlier fixes are included. Entries marked Listened are still left out when that box is ticked; set Quantity high to queue them all at once.
- The existing "recorded before the pronunciation fix" checkbox is unchanged. The new box takes priority when it has a word in it.
- Not tested on a phone. node --check and the tag-balance check pass.

## v618 — 2026-11-21

**Ask:**
- In Review Mode, the Listened button, once it marks a story as listened, goes to the next story in the same group (a saint goes to the next saint) that is not yet marked Listened, opens it, and starts playing it. (First built as a separate Next button; removed at my request.)
- In Review Mode, after the closing prayer is read, don't scroll back to the top: stay at the bottom where the buttons are.

**Implementation:**
- Pressing Listened (to mark, not to uncheck) now calls reviewGoNext() right after the save is started, before it is awaited. reviewGoNext() walks forward through filtered() entries of the same type t, skips any that are already Listened, have no recording of their own, or have no story text, opens the first one left with openArticle(), and calls startAudioPlayback() inside the same tap so iPhone Safari allows the sound. It does not wrap around; at the end of the list it says so in the status line. The target is opened from the top: its remembered scroll and audio position are cleared first.
- The top-of-story reset after the closing prayer (finaleRise, v575) is skipped in Review Mode. finaleStayPut() just switches the white marker off and leaves the page and the playback position where they are. Normal readers still get the rise.
- Not tested on a phone. Checked with node --check and the tag/brace checkers only.

## v617 — 2026-11-15

**Ask:**
- Tapping any Review Mode button (Proof, Audio, Image, Flag, JSON, Listened, Fix) makes the card slide down and close on my iPhone. Fix it.

**Implementation:**
- Cause: haptic() (v568). iPhone Safari has no navigator.vibrate, so it falls back to appending a hidden switch label to document.body and calling lbl.click(). That synthetic click bubbles to the document-level click handler, which saw a click whose target was outside #article and closed the card, on every .rtBtn tap. Chrome has navigator.vibrate, so haptic() returned early there and it never showed up in desktop or headless tests.
- Reproduced in headless Chromium with navigator.vibrate removed: all four buttons tested closed the card, with the reason "click-outside on LABEL". After the fix none do.
- Fix: the hidden label is now appended inside #article (not document.body) and its click calls stopPropagation(), so it can never read as a click outside the card. The haptic itself is unchanged.
- v616 (a diagnostic build that named what closed the card) is superseded by this version and its code is not included.

## v615 — 2026-11-15

**Ask:**
- Two lines show before the Review Mode buttons. Make it one.

**Implementation:**
- The share row ends with a rule (.artShareRow border-bottom) and the Review Mode tools block began with its own rule (.reviewTools border-top), so the two stacked. Same fix v562 used for the Report button: `.artShareRow ~ .reviewTools` drops its top rule and its top margin shrinks from 30px to 14px, so the share row's rule is the one divider.
- Not fixed in this version: a report that tapping a Review Mode button closes the card. Could not be reproduced (a headless browser tap on JSON, Proof and Image left the card open, and JSON copied), so no change was made for it.

## v614 — 2026-11-15

**Ask:**
- When I hear something wrong in a story, getting that story onto the clipboard as JSON to paste into ChatGPT or Claude takes too much effort. Add a "Copy JSON" button at the bottom of the article in Review Mode.

**Implementation:**
- New "JSON" tool (id tkCopyJsonBtn) in the Review Mode tools block (second row, first column, under Proof). Same gate as the other tools: Review Mode on, owner unlocked, entry has article text.
- entryJsonText(d) builds the text with the same buildExportPayload() Manage → JSON — Filtered uses, with every field on (including article and audio), wrapped as {v, entries:[entry]}. It pastes straight back into Manage → Paste JSON (Add / Update) by id, so the corrected story goes back in unchanged.
- copyEntryJson() writes to the clipboard from inside the tap (navigator.clipboard.writeText, then the execCommand fallback the JSON viewer uses). If both are blocked it opens the existing JSON viewer so Copy All / Select All still works. The status line under the button says Copied or why not.

## v613 — 2026-11-01

**Ask:**
- While narration plays, the white marker inches down the page and the page only scrolled when the sentence ran off the very bottom of the screen - but the play/pause circle floats over the bottom of the page, so the words being read were hidden behind it. Scroll as soon as the bottom of the marker reaches the button, not at the end of the page

**Implementation:**
- ensureActiveCueVisible() treated the whole article height as visible. It now uses audioPlayerLimit(): the top edge of the floating play/pause circle (#audPlayBtn, or the bar if it is higher), in the article's own coordinates, minus PLAYER_GAP (6px). When the narration bar is not showing it falls back to the full height, exactly as before.
- The test for "does this sentence need to move" now includes the marker's own 3px of padding, so the marker's bottom edge clears the button, not just the text. When it does move, nothing else changes: it glides to the same spot as before (the sentence's top just below the sticky header; a sentence too tall for the space gets its bottom just above the button, with the usual 16px margin).
- Section changes (the heading rising to the top) are untouched.

## v612 — 2026-11-01

**Ask:**
- The return from the viewer's zoom to the Ken Burns drift was too fast. Slow it to the drift's own speed so nobody can tell the difference

**Implementation:**
- The drift (kenBurnsPhoto) pushes in from 1x to 1.5x over 18s (13.64% of 132s), with a sine ease-in-out, then rests before its next phase. The return now moves at that pace: 18s per 1.5x of zoom (ln(zoom) / ln(1.5) x 18s, measured on a log scale so it looks even), and for the sideways move back to the focal framing about 6 px/s, whichever of the two takes longer, kept between 3s and 30s. The curve is the drift's own cubic-bezier(.37,0,.63,1) (easeInOutSine). It comes to rest on the focal framing exactly like one of the drift's own phases, and the drift's push-in then starts from rest, so there is no visible seam. Typical returns: 1.2x about 8s, 1.5x 18s, 2x and over 30s (capped), pinched out to the whole picture about 24s, a sideways pan of 130px about 22s.
- Also fixed: a pan or pinch that began before the picture had finished loading could leave the view half-switched (zoom stored but not drawn, and no return). The gesture now starts manual mode itself if it is not on yet.
- A touch at any moment cancels the return and hands control back to the viewer, as before. Constants: PV_KB_PHASE_MS, PV_KB_PAN_PXS, PV_RETURN_MIN_MS, PV_RETURN_MAX_MS (PV_EASE_MS is gone).

## v611 — 2026-10-31

**Ask:**
- If the Ken Burns drift had zoomed the picture in, the viewer could not pinch out to see the whole picture - only zoom in further

**Implementation:**
- Two causes. (1) The drift's zoom (scale up to 1.5x) sat on the image underneath the viewer's own zoom, so "1x" for the viewer was really whatever the drift had reached. (2) Even at its smallest the full-screen view is the cover-cropped picture, so the whole picture could never be shown.
- A touch now takes over completely. The first touch that turns into a pan or pinch reads the drift's current scale and anchor (computed style), adopts exactly that view as the viewer's own (no jump), and switches the picture into a "manual" mode (.pv-manual): the drift is switched off, the image is laid out at its full cover size and moved/zoomed purely by one transform on #photoViewStage. In that mode the viewer can pinch out down to the zoom at which the WHOLE picture fits on the screen (min(W/Rw, H/Rh), about 0.58x for a 4:5 photo on a phone; centered, black bars at the sides it does not fill) and in up to 5x. The pan limits and the pinch-keeps-the-point-under-the-fingers rule are unchanged.
- 3s after the last finger lifts, the picture eases (2s, as before) back to 1x on its focal framing, then leaves manual mode: the drift's animation is switched back on, so it restarts from the beginning of its cycle exactly on the focal point. (pv-paused is replaced by pv-manual.)

## v610 — 2026-10-31

**Ask:**
- After the auto zoom-out the picture did not go back to the focal point, so the Ken Burns drift ran around some other point. Make the zoom-out slower

**Implementation:**
- v609 eased the zoom out around whatever was on screen and left the picture panned wherever the viewer had dragged it. The Ken Burns anchor (--fpx/--fpy) is a point in the screen-sized frame, which is right only while the frame sits at the picture's own focal framing, so after a pan the drift zoomed around the wrong spot (nothing was lost; the framing had moved away from it).
- Now, 3s after the last finger lifts, the picture eases all the way home - zoom back to 1x AND the view back to the focal framing (pvHome(), the same crop it opened with) - and only when it arrives does Ken Burns restart, so the drift always begins on the focal point. A pan-only change eases home too. If the viewer is already home, Ken Burns restarts at 3s as before.
- The ease-back is 2.0s (was 0.6s), a smoothstep curve; the zoom is interpolated in log-scale and the view centre in a straight line, so it reads as one smooth pull-back. PV_EASE_MS is the one number to tune. A touch during the ease cancels it and keeps Ken Burns held.

## v609 — 2026-10-31

**Ask:**
- Full-screen photo should behave like iPhone Photos: pinch to zoom and pan with one finger in any direction. No double-tap zoom, and the side arrows are not needed. Any zoom or pan stops the Ken Burns drift; it restarts three seconds after the finger lifts

**Implementation:**
- Replaces v608's drag / hold-an-edge pan and its arrows. One model: the view is a window onto the picture at its cover size, with a zoom s (1 to 5) and a top-left (ux, uy). A two-finger pinch keeps the point between the fingers fixed under them while the zoom changes; one finger pans 1:1 in any direction. At 1x the pan still reveals the sides the screen crops off; zoomed in it reaches every part of the picture. Clamped so no black edge is ever shown.
- Drawn as two parts so they never fight: the zoom/pan moves a new wrapper (#photoViewStage, a CSS transform), the sideways slide uses object-position (--pvx/--pvy), and the Ken Burns animation stays on the image inside it, untouched.
- Ken Burns is held still the moment a finger lands. Three seconds after the last finger lifts it restarts; if the picture is zoomed in, it eases back out to full size over 0.6s at the same time (keeping the part being looked at centered), so the slow zoom never runs on top of a zoomed-in view. A picture only panned sideways stays where it was left.
- A quick tap still closes the view; a pan or pinch never does (short click-suppress flag). Safari's own page pinch is blocked inside the view (touch-action:none plus gesture events). No double-tap zoom.

## v608 — 2026-10-31

**Ask:**
- In the full-screen photo, let the viewer look at the parts of the picture the screen crops off: touch and drag it, or hold a side of the screen so it glides that way smoothly, and let go to stop

**Implementation:**
- The full-screen view is object-fit:cover, so on a phone it hides about 31-69% of a picture's width (42% for a 4:5 photo) and nothing top to bottom. Left/right is therefore the main use; up/down only exists for a picture taller than the screen.
- Hold the left or right edge zone (outer 28% of the width; top/bottom 20% for tall pictures) for 0.22s and the picture glides toward that side, easing up to about 170 px/s, until the finger lifts or the picture's edge is reached. Dragging a finger (or mouse) anywhere moves it 1:1 and stops when released. Both only move object-position through new --pvx/--pvy variables; the Ken Burns zoom anchor (--fpx/--fpy) is untouched.
- A quick tap still closes the view exactly as before (a drag or hold sets a short click-suppress flag so letting go never closes it). The Ken Burns zoom pauses while the viewer is panning and resumes 4s after the last touch.
- Faint arrows at the sides (only for directions that exist, only while there is more to see) fade in on open and on touch and fade out after 4s.
- .photoView is now touch-action:none (was manipulation) so the browser does not claim the drag; pointer events handle mouse and touch the same way. Reset on every open/close, so the next picture starts at its own focal point.

## v607 — 2026-10-30

**Ask:**
- The feast-day pill beside the year (e.g. "Jan 1") is too small. Six sizes were mocked up at true size; option B (16px) chosen

**Implementation:**
- .ahFeast: font-size 12px -> 16px, padding 3px 9px 2px -> 5px 12px 4px. Everything else unchanged (gold soft-3D finish, system sans bold, saints only, hidden while the find box is open).

## v606 — 2026-10-30

**Ask:**
- The pronunciation rules summary (Manage → Import → Browse all pronunciation rules) showed the Kokoro sound as phonetic symbols (/jukəɹɪstɪk pɹ'Aəɹ w'ʌn/). Wanted it in real letters

**Implementation:**
- prbGuide(r) turns a rule's kokoro_ipa into the app's readable respelling with the existing lpGuideOf() (the same one the pronunciation tool already uses for "Already fixed — said ..."), e.g. /jukəɹˈɪstɪk pɹˈAəɹ wˈʌn/ -> yoo-kuh-RIHS-tihk PRAY-uhr WUHN (stressed syllable in capitals). The row now reads "says yoo-kuh-RIHS-tihk PRAY-uhr WUHN" and the opened rule says "Said as: ..." instead of "Kokoro sounds: /.../". The raw symbols stay in the opened rule as a small grey "Symbols" line so they can still be checked, and search matches the readable spelling too. If a rule's symbols can't be converted it falls back to showing the symbols exactly as before.
- No change to what is recorded or saved; display only.

## v605 — 2026-10-30

**Ask:**
- A Run of several recordings showed only "Running · 39s" and "No step details yet" - no progress. Wanted the summary to show, per article, the time from the start of the job until its audio link was updated (the first article carries all the load/setup time, the rest just their own record time)
- (Also asked: the phonetic spelling on the summary instead of "kokoro" - not built yet, waiting on which of two readings is meant)

**Implementation:**
- Line 2 of the Run box only looked at the GitHub workflow steps. If that fetch returned nothing (job not started yet, or the call failed) it stayed blank even though the batch was already being recorded. It now prefers the task line ("Task 2 of 5 · St. Leo the Great") whenever any task of this Run is in progress or finished, falls back to the step line, and otherwise says why there are no steps ("Waiting for the job to start…" / "Steps unavailable (HTTP 403)").
- The summary sheet now has an Articles section above the steps: one row per task of the Run with its time on the right. The orchestrator commits the audio file and data.json (the link) BEFORE it stamps the task's updatedAt, so updatedAt is the moment the link was updated. First finished article = that moment minus the job's start (includes setup/load, labelled), every later one = its moment minus the previous article's (its own record time). In-progress rows say "recording…", errors say "failed". No script changes.
- The last finished Run (steps, articles, times) is kept in localStorage (tk-last-run) so the summary is still there after reopening the app.

## v604 — 2026-10-29

**Ask:**
- During a Run the Task Automation list jumped around so jobs couldn't be tapped, and the status text was tiny and a wall of words. Wanted three simple lines ("1 of 8 loading…"), tap to see the whole thing with each step's time on the right, plus the overall total

**Implementation:**
- Cause of the jumping (seen in the screen recording): every ~3s poll wrote three different things into the one #tkCount line - "Loading…" (loadWorkLog), the task count (renderTaskList), then the full step-by-step paragraph (triggerWorkflow). That line was 1 to 5 lines tall, so everything below it moved. #tkUpNext and #tkCount were also unstyled (tiny serif type, no padding).
- New fixed-height Run status box (#tkRunBox, always exactly three single lines, 15px): 1 = state + elapsed ("Running · 1m 04s", "Finished · 1m 41s"), 2 = progress ("6 of 14 · Install Kokoro", or "Task 2 of 5 · St. Leo the Great" once the orchestrator step is running), 3 = Up next. Tap it for #tkRunSheet: every workflow step with its duration at the right and the total at the bottom. The sheet floats over the list (position:absolute) so opening it moves nothing. Tap again to close.
- triggerWorkflow(): when its log element is #tkCount (the Task Automation Run) it feeds tkRun state instead of writing text; Resize/Convert and every other caller are unchanged. tkFetchSteps() returns the step objects (name, status, started_at, completed_at); tkFetchStepsSummary() kept as a wrapper.
- loadWorkLog() no longer flashes "Loading…" on refreshes after the first load.
- renderTaskList(): the header, chips and rows are only rewritten when their markup actually changed, so a poll with no new information no longer rebuilds the rows under a finger (and a swiped-open row stays open).

## v603 — 2026-10-29

**Ask:**
- Picture Review (and the image-finalize Approve screen) jumped around while typing in the notes box. Tapping the photo should open it full screen

**Implementation:**
- .tkImgNotes was font-size 13.5px. iOS Safari zooms the whole page when an input under 16px takes focus, which matches the screen recording (page enlarged, "Neither" clipped at the right edge, header scrolled away, then zooming back out on blur). Now 16px, same rule the Add Task form already follows.
- renderTaskReview(): a re-render of the SAME review (same task id, status, candidate side, original/final toggle) while the notes box has focus is now skipped, so a work-log refresh can no longer rebuild the textarea and drop the keyboard mid-sentence. A re-render of the same review while NOT typing keeps the scroll position and the typed notes instead of resetting to the top. Signature stored on #tkReviewScroll as data-rv-sig.
- While a Run is active a ~3s poll (triggerWorkflow onPoll -> loadWorkLog -> renderWorkLog) re-rendered the whole review screen even with nothing changed. That rebuilt the photo (the flash while idle) and reset scroll to the top. Picture Review / image-finalize now skip the re-render when the markup is byte-identical. Notes also survive tapping Other image.
- Tap the photo in any review (candidate A/B, final, original) to open it in the existing full-screen #imgLightbox; tap again to close. One delegated listener on #tkReviewScroll. The panel is z-index 155, the lightbox 200.
- Not reproducible here: the iOS focus-zoom itself (headless Chromium does not zoom on focus). The 16px rule is the documented trigger; the re-render guard and the tap-to-open are tested.

## v602 — 2026-10-29

**Ask:**
- Tapping a rule in Manage → Import → Browse all pronunciation rules did nothing, so no rule could be deleted

**Implementation:**
- prbKey() joined the rule type and text with a NUL character (\u0000). The key goes into a data-k HTML attribute, and the HTML parser turns NUL into U+FFFD, so the value read back from the row never equalled the key and the row never opened. Separator is now '|' (still 2 characters, so the delete handler's key.slice(2) is unchanged). Verified in headless Chromium: NUL round trip fails, new key round trips.

## v601 — 2026-10-28

**Ask:**
- A manually set focal point per photo (a tap, not AI) so the Ken Burns zoom follows the face instead of cropping it or zooming into empty space. Set in the article, on the full-size photo, with a switch in its bottom-right corner (label "Focal mode" above it); invisible when off, but touching that corner turns it on. The switch hides as soon as the photo starts to shrink and returns when it is full size. Points live in one file, Images/focal-points.json.

**Implementation:**
- NEW FILE (created by the first save, nothing to upload): Images/focal-points.json = {"v":1,"points":{"<entry img string>":{"x":%across,"y":%down}}}. Keyed by the exact `img` value in data.json, so a replaced picture has no point. Written only by focalFlush() through lpUpdateJsonFile() (the pronunciation-rules helper: read, change, write, retry on conflict); batched 4s after the last tap = one commit/build. Read by focalLoad() (live file, cache-bypassed); this device's own recent edits (localStorage focal-recent, 3h) win over the live file until the deploy catches up.
- Zoom: hero (#flyPortrait img) gets CSS vars --fox/--foy (zoom anchor) and --fdx/--fdy (the old 2%/1.5% drift, cut down by focalDrift() to what the overhang allows, so no blank edge); full-screen view gets --fpx/--fpy (object-position + transform-origin, and the same in every kenBurnsPhoto keyframe). No point = the CSS fallbacks, i.e. exactly the old 50% 38% behaviour.
- FOCAL_ZOOM_FOR_VISITORS = false: only Review Mode sees the point-following zoom. To open it to everyone change that one const to true.
- Tool: #focalUi (44px touch box over the photo's bottom-right corner), #focalLbl, #focalNext ("Next unset ›" opens the next entry with a photo and no point), #focalCross. Review Mode + manageUnlocked() + portrait + photo at full size only (focalEligible(): article open, not peek/rising/morphing, flyT === 0). flyT is the shrink progress that updateFly() already computes. Focal mode on: body.focal-on stops the drift and a tap on the (invisible inline) photo calls focalTapEvent() instead of opening the full-screen view. Switch state is remembered (localStorage focal-mode). #focalUi/#focalNext added to the outside-click and gesture exclusion lists.
- Landscape is not covered (different layout); setting a point there is not offered.

## v600 — 2026-10-28

**Ask:**
- Roll the feast-day pill out to all visitors (it was Review Mode only in v597-v599).

**Implementation:**
- CSS only: deleted the `.ahFeast{display:none;}` gate and changed `.review-on .ahFeast{` to `.ahFeast{`. Nothing else changed: same pill (system sans, bold, 12px, mixed case, soft-3D gold), saints only, first date of the Feast day fact, hidden while the Review Mode find box is open (that rule stays; visitors never have a find box).

## v599 — 2026-10-28

**Ask:**
- Feast-day pill: mixed case ("Aug 13") with natural letter spacing instead of capitals. Easily readable, not too much.

**Implementation:**
- CSS only: removed text-transform:uppercase, letter-spacing .08em -> 0, padding 3px 10px 2px -> 3px 9px 2px (the text is narrower without capitals). Font (system sans, bold, 12px) and the soft-3D gold finish are unchanged from v598. Still Review Mode only, still hidden while the find box is open.

## v598 — 2026-10-28

**Ask:**
- Feast-day pill: smaller, in the iPhone system sans, bold (option 2 of the samples), with the soft-3D gold finish (option 5): gradient, top highlight, soft drop shadow. Still Review Mode only.

**Implementation:**
- CSS only, plus the pill text is now sent as "Aug 13" and the caps come from text-transform. Pill: 12px / 700 / letter-spacing .08em, font stack -apple-system, system-ui, Helvetica Neue, Arial; padding 3px 10px 2px + 1px #9E7A2C border; gradient #E9D083 > #D4AE57 > #B98F3A; shadow 0 1px 4px rgba(0,0,0,.35) + inset top highlight.
- Unchanged from v597: Review Mode only (.review-on), hidden while the find box is open. To open it to everyone: delete `.ahFeast{display:none;}` and change `.review-on .ahFeast{` to `.ahFeast{`.

## v597 — 2026-10-28

**Ask:**
- Saints: a gold-gradient pill with the feast day (e.g. AUG 13) beside the year in the article header. Review Mode only for now.
- If the Review Mode find box (hold the year) needs the room, the pill steps aside.

**Implementation:**
- fillArticleBody: feastPillHtml(d) adds <span class="ahFeast"> right after the year, for saints (t 's') with a parseable "Feast day" fact; the first date listed is shown as MON D.
- CSS: the pill is gold like the landscape Quick Facts band (.artLandBackHead gradient). It is hidden by default and shown only under body.review-on, so turning it on for everyone later is ONE edit: delete the line `.ahFeast{display:none;}` and change `.review-on .ahFeast{` to `.ahFeast{`.
- `.ahYearRow:has(.artFind) .ahFeast{display:none}` hides it while the find box is open.

## v596 — 2026-10-27

**Ask:**
- Stop a save from the phone from silently writing the phone's whole (older) copy of data.json over GitHub's, which put old audio links and old flags back.

**Implementation:**
- publishToGitHubAttempt: GitHub's default file read sends no body for files over 1 MB (data.json is about 2.2 MB), so the read-merge step threw, was caught, and the save went out as the phone's own copy. Now: the sha is read first, then the body is read with the raw media type (as fetchDataJsonFromGitHubAPI already does), then the merge runs.
- Fail closed: if the body can't be read or has no entries list, the save is refused with "Publish failed: ... nothing was saved"; dirtyEntryIds / deletedEntryIds are kept so the next try still has them. Before, it fell through and published this session's copy as-is.
- Order matters: sha first, body second. A commit landing between the two reads makes the PUT fail 409 and retry, so the merge is never built from a body older than the sha it overwrites.
- Not changed (known gaps): a publish with nothing marked dirty still writes this session's entry list; the workLog.json reads (loadWorkLog / saveWorkLogAttempt) use the same content-field read and will break the same way once that file passes 1 MB.

## v595 — 2026-10-23

**Ask:**
- Show the recorder's pronunciation decisions on a finished recording as an easy-to-read numbered list, so I don't have to dig in logs.
- A button to browse every pronunciation rule, see how many there are, and tap one to delete it.

**Implementation:**
- New tkRenderPronDecisions(t) reads t.result.pronunciationDecisions (written by audio-generate.mjs 2026-10-23T14:30) and renders a "Pronunciation decisions" section: number, bold word, arrow, what was said, reason tag (red-tinted for dictionary rules). Shown in both the Audio Review and the already-published audio-generate views. CSS .tkPd*.
- Manage → Import: "Browse all pronunciation rules" (#mPronBrowseBtn) opens #prbPanel: count by kind, search, filter chips (Words/Phrases/Pauses/Spoken titles/Check these), tap a rule for details and Delete (confirm). Reads/writes via lpUpdateRules (read = mutate returning false); delete matches exact text + pause/alias type. "Check these" flags one-letter rules and "the" saved as θʌ/θɛ.

## v594 — 2026-10-21

**Ask:**
- In Two sounds, call an AI model to fill in the two sounds and their meanings.

**Implementation:**
- "Fill in with AI" button: one aiAsk() call (first key saved on the device: Claude, then OpenAI, then Gemini) with
  AI_TWO_PROMPT (the app's respelling sounds and the long-i / bare-y traps) and the word's sentence; fills the two
  sound and meaning boxes and the Will say lines. Nothing is saved until OK. aiAsk() takes an optional system prompt.

## v593 — 2026-10-21

**Ask:**
- From the press-and-hold pronunciation picker, a link to add a word with two sounds (a heteronym) to the list,
  then re-queue the articles with that word that are not marked Listened.

**Implementation:**
- "Two sounds" link in the picker: two sound boxes (typed like Type it, with a Will say line) and two "when it means"
  boxes. OK writes pronunciation/heteronyms.json ({v, words: {word: {name: {say, ipa}}}}; names from the meanings'
  first words, else sound1/sound2) via lpUpdateJsonFile, then pronQueueRerecords(word, {anyCase:true}) queues every
  recorded, non-Listened article containing the word in any capitalization; the toast gives the count.
- Needs heteronyms.mjs 2026-10-21, which reads that file alongside its built-in list.

## v592 — 2026-10-19

**Ask:**
- Dial the gold line's finale back a bit, and have it happen while the name glows.

**Implementation:**
- finaleRuleGlow: 1.35x wide (was 1.6), 2x thick (was 2.6), softer glow; reaches full size at 10% (0.34s) instead
  of 30%, holds to 40%, then eases back with the name's fade (ease-out), all within the same 3.4s.

## v591 — 2026-10-19

**Ask:**
- In the end-of-article animation, the line below the saint's name should get thicker, grow wider to the right,
  glow bright, then shrink back to its original size and shape.

**Implementation:**
- At "pray for us" (with the name's blue glow) .ahTaper gets .finaleRule: keyframes finaleRuleGlow over 3.4s,
  scaled from its left end to 1.6x wide and 2.6x thick with a bright gold drop-shadow glow, held, then back to
  normal. Removed after 3.6s and on finale reset.

## v590 — 2026-10-19

**Asks:**
- Keep the screen from timing out while an article is being listened to (articles run about five minutes).
- The white marker disappears after each sentence and reappears at the next. It should never disappear: stretch
  down and slide into place; when it has to go up (a tap), slide up and rubber-band into place.

**Implementation:**
- Screen Wake Lock: syncScreenWake() holds navigator.wakeLock('screen') while the audio plays (play/playing/pause/
  ended/emptied listeners on the audio element, visibilitychange to retake it, stopAudio to release). No-op where
  unsupported.
- updateActiveCue: in the gap between two cues the previous cue stays active (cueIndexForTime gave -1 there,
  which hid the bar). Before the first cue it is still -1; 'ended' and stop still hide it.
- updateAudioActiveBar: on a new sentence below, the bottom stretches first (200ms), then the top slides (260ms);
  above, one 520ms move with an overshooting curve. Same-sentence updates (scroll) unchanged; the finale's own
  frame-by-frame drive is left alone (barMoveBusy).

## v589 — 2026-10-19

**Ask:**
- The selected (Next) match should be the same yellow, just a bit thicker with a brighter glow, not orange.

**Implementation:**
- .artFindBox.cur: 5px, #fff07a, four-layer yellow glow (up to 44px); the title's current-match highlight is
  the same lighter yellow.

## v588 — 2026-10-19

**Ask:**
- Instead of a box, a bright yellow underline under each found word that glows, like the white reading bar.

**Implementation:**
- .artFindBox is now a 3px glowing yellow bar at the bottom of the word's rect (orange, 4px, for the Next/current
  match); the redrawn dark word from v585 is gone, so the story text shows as-is. The title keeps its yellow
  ::highlight.

## v587 — 2026-10-19

**Ask:**
- The Next button should change colour while pressed, in the site's colours.

**Implementation:**
- .artFindGo.pressing (added on pointerdown, removed on up/cancel/leave): gold background (--gold-bright),
  dark navy text, short fade.

## v586 — 2026-10-19

**Ask:**
- Make the arrow and Clear one button that says "Next": a press goes to the next match; holding it about a second clears.

**Implementation:**
- .artFindGo labelled "Next"; the Clear button is gone. pointerdown starts an 800ms timer that runs artFindClose()
  while the finger is still down (so the clearing is visible), and the following click is then ignored; a shorter
  press is a normal click (artFindNext).

## v585 — 2026-10-19

**Ask:**
- On the iPhone the find boxes covered the word (solid orange/yellow, word invisible).

**Implementation:**
- iPhone Safari didn't blend #artFindLayer with the text under it. Blending removed: each box is solid yellow
  (orange for the current one) and draws its word in dark letters with the story's own font, size, spacing and
  capitals (copied from the word's element), so it reads the same everywhere.

## v584 — 2026-10-19

**Asks:**
- Find highlighted the headings but not the matching words in the story (iPhone).
- A tiny arrow button next to Clear: each press goes to the next highlighted word, round and round.

**Implementation:**
- Story matches are now yellow boxes in #artFindLayer (absolute, over the text, pointer-events:none,
  mix-blend-mode:difference), placed from Range.getClientRects(); repainted on ResizeObserver. iPhone Safari
  does not paint ::highlight on the Review-mode story (user-select:none), which is why only headings lit up.
  The title still uses ::highlight. A finger passes through the boxes, so press-and-hold still opens the picker.
- "›" button: artFindNext() cycles 1, 2, 3, then 1 again; scrolls the word to a third of the way down below the
  sticky header and marks it orange; the count shows "2/3".

## v583 — 2026-10-19

**Ask:**
- Review mode: press and hold the year for a small search box beside it. Highlight in yellow every place a word
  with those letters appears (title or anywhere in the story), the WHOLE word, so it can then be held for
  pronunciation fixing. A "Clear" button next to the box clears it.

**Implementation:**
- Hold the year 450ms and lift: box + Clear (+ a match count) open after the year, keyboard up. A short tap still
  jumps to Article Status. Words matching (case-insensitive, 2+ letters) in .ahName and #artStoryText are lit with
  CSS.highlights ('artFind', ::highlight yellow), which changes no DOM, so cue spans and press-and-hold keep working.
  Re-run after applyCueMarkup. Clear removes highlights and box. Needs iOS 17.2+ (says so if unsupported).

## v582 — 2026-10-19

**Ask:**
- Entries whose recording has the prayer but lost the flag should drop off the "Add closing prayer" list.

**Implementation:**
- When an article's timing shows a prayer (finaleInfo.prayerByTail) but the entry has no audioInvocation, the
  app sets it and saves it (dirtyEntryIds + publishReviewAction, quietly), on the owner's phone only (Manage
  unlocked and a GitHub token set). Opening the article is enough; it doesn't have to be played to the end.

## v581 — 2026-10-19

**Ask:**
- Blessed Virgin Mary and others have the closing prayer in their recording but no glow and no reset at the end.

**Implementation:**
- Root cause: syncAudioStatusFromGitHub() copied only audio/audioTitleEnd/audioTiming after a recording, so the
  phone kept the entry without audioInvocation; any later save from the phone (Listened, an edit) wrote that copy
  back to GitHub and the flag was gone. It now also copies audioInvocation, audioPron and audioEngine.
- The finale also runs when the recording itself shows a prayer: 2s or more of audio after the last sentence
  (finaleInfo.prayerByTail), so entries that already lost the flag work without any data repair.
- "Add closing prayer to recorded saints" now honours the Category picker (Saints only, so another category lists none).

## v580 — 2026-10-16

**Ask:**
- In Review mode, show the timeline icon in white once an entry is marked Listened (the green button), for every type
  (saints, councils, persecutions, Marian, Eucharistic, events), so the coloured icons are the ones still to check.

**Implementation:**
- render() adds class "listened" to an icon when entryShowsListened(d) (recording exists, Listened checked, not a
  fallback recording: the same test the green button uses). CSS "body.review-on .ev.listened" makes the icon, its ring
  and its glow white, overriding the type colour and the gold council glow; outside Review mode nothing changes.
- Pressing Listened (or Record, which clears it) updates that one icon at once via paintListenedIcon(); no redraw.

## v579 — 2026-10-15

**Asks:**
- Closing prayers for more than saints. Marian apparitions: "Our Lady of Fatima, pray for us." Councils: "Holy Spirit,
  protector of the Church, guide us into all truth." Persecutions: "Holy martyrs of the Church, pray for us."
  Eucharistic Miracles: "O Sacrament most holy, O Sacrament divine, all praise and all thanksgiving be every moment
  thine." Events: none. Miraculous Medal and Beauraing & Banneux have their own wording.
- Pressing Play with the marker off screen still crept slowly on the iPhone.

**Implementation:**
- otherPrayerOf(d) (with PRAYER_BY_TYPE / MARIAN_PRAYER_BY_NAME) mirrors invocationFor() in audio-generate.mjs; used by
  finalePrayerText and the browser-voice path. New recordings carry the prayer and set audioInvocation, which is what
  turns the blue-glow finale on; recordings made before this change get it only when re-recorded.
- quickScrollTo no longer compares scrollTop to its last value to guess that the reader took over (iPhone momentum
  and rounding tripped it, the audio then started at once and the slow follow-glide ran under it). Touch and wheel
  already cancel through audioFollowToken. begin() now catches a refused play() so the Pause icon never sticks.
- The "Add closing prayer to recorded saints" backfill is unchanged (saints only) until audio-invocation.mjs is seen.

## v578 — 2026-10-14

**Ask:**
- When a new word is added to the pronunciation guide, automatically queue every article that has the word for
  re-recording, and say how many were queued. Leave out any article already marked Listened.

**Implementation:**
- After the pronunciation picker saves a spelling (or a pause) to the rules file, pronQueueRerecords(phrase)
  queues an audio-generate task, with the saved Voice & pacing settings, for each entry that reads the phrase
  (entryReadsPhrase: same text and matching as the recorder: the saint's name, headings and bodies, case-sensitive,
  whole words) AND already has a recording. Left out and counted separately: entries marked Listened
  (entryIsListened), entries with a recording task already waiting, and entries held for rewording (a long
  sentence). Entries with no recording yet are not queued; they will use the new sound when first recorded.
  The toast reads, e.g. "Saved ✓ “Cyriacus” — 7 articles queued for re-recording (2 left out: Listened)". If the
  queue cannot be saved (no GitHub token or voice chosen) the pronunciation is still saved and the toast says why.
  Pronunciations added elsewhere (pronounce.html) do not queue anything.

## v577 — 2026-10-14

**Ask:**
- Be able to select the items that are not marked as listened to, to re-record everything except what has
  been marked Listened.

**Implementation:**
- Manage → Task Automation → Add Task → Record audio: when "Regenerate even entries that already have audio"
  (or the recorded-before-the-fix list) is on, a new checkbox "Leave out entries marked Listened (N)" appears,
  ON by default, N = how many entries in the chosen category it protects. entryIsListened(e) = has audio and
  qc.pronChecked (the green Listened button). audioGeneratePool drops those entries, so the list, the count and
  the queued task all leave them out. The choice is remembered with the other Add Task settings (tkBatchSkipListened).
  Untick it to re-record everything, listened or not.

## v576 — 2026-10-14

**Ask:**
- If the white marker is off screen when Play is pressed (e.g. it sits at the top and the reader scrolled to the
  bottom), the audio started and the page crawled back to the marker, jittery, slowing and speeding with the
  audio. Instead: quickly move to the marker's spot first, then start playing.

**Implementation:**
- startAudioPlayback finds the cursor's line (cursorCueIdx: the active cue, else the cue at the current time,
  else the first line when before it) and the spot the Play-triggered follow would glide to (its section heading
  at the top). If the page is more than 60px from that spot (or, for a cue with no heading, the cursor is off
  screen), quickScrollTo glides there in 240-480ms (ease-out) and only then plays; the follow that Play triggers
  next finds nothing left to move. The button shows "pause" at once; pressing it again during the glide cancels
  the start; a drag or scroll by the reader skips the glide and starts. Measured in a real browser, cursor at the
  top and the reader at the bottom: before, the page had crawled 110px in 3s while the audio ran; now it arrives in
  0.35s, the audio starts at 0.4s, and nothing moves afterwards.

## v575 — 2026-10-14

**Ask:**
- The blue glow and its background are too much: go back to the soft blue shadow, more subtle, a little
  bigger as it fades out.
- The rise at the end of a story goes too slow. Move the white marker to the top line the way it moves
  elsewhere, then leave it lit there as the cursor. Remember that spot so pressing Play starts from the
  very beginning.

**Implementation:**
- finaleRise now uses animateFollowScroll's own timing (700-1800ms by distance) and its morphEase curve instead
  of the slower constant-speed-then-slow-down curve (about 4-5s on a long story). The old finaleRiseEase and
  its speed constants are gone.
- Blue glow: v574's solid halo behind the name is gone. The glow is the soft four-layer text-shadow again, and
  finaleBlueGlow now grows a little (outer layer 84px to 128px) while it fades over 3.4s.
- On arrival the marker no longer fades out. The playback position is set to 0, the very beginning (the recording
  opens with the saint's name; an earlier draft of this entry started at the first line), setActiveCue(0) keeps the
  marker and line lit, and saveCurrentCardPosition() stores it (a position of 0 saves nothing, so reopening also
  starts from the top). finaleParkedAtTop makes setActiveCue ignore "no sentence" updates until playback reaches the
  first line, so the marker stays lit while the name is spoken. The finale's own state resets as usual.

## v574 — 2026-10-14

**Ask:**
- The end of a story fades out, jumps to the top and fades back in; the flash is not wanted. Just
  reset it: the prayer and the saint's name glow as they do now, 1.5 seconds pass, then the white
  marker line on the left moves at medium speed up to the top of the article and slows gradually
  to a gentle stop at the first section header.

**Implementation:**
- finaleTick step 1 no longer fades #artBody, jumps scrollTop to 0 or clears the marker (the
  setActiveCue(-1) call is gone). The sentence's own highlight is cleared but #audioActiveBar stays
  on the last sentence while the name glows and the prayer is spoken. finale.hold makes setActiveCue
  ignore cue changes in that time (the audio 'ended' event also calls setActiveCue(-1)). Found by a real-browser
  test: the marker was already hidden the instant the last sentence ended, before the finale started, so
  finaleOwnsEnd() also keeps it lit from the end of the last sentence on.
- New finaleRise(), started FINALE_RISE_DELAY (1.5s) after the prayer ends: one animation drives the
  scroll position and the marker's top and height together, from the last sentence to the first
  section heading (the same resting spot followAudioSection uses). Medium constant speed (about
  1100 px/s) for the first 45% of the way, then a smooth slow-down to a stop (finaleRiseEase). A
  manual drag or scroll, scrubbing back, a swipe or closing the article cancels it. After landing
  the marker rests briefly and fades out gently.
- Rising marker and scroll share one progress value, so the marker never goes under the sticky
  header. The marker's own top/height CSS transition is switched off while it is driven.

## v573 — 2026-10-12

**Ask:**
- At the end of a story, drop the words "pray for us" (they distract). Instead, when it says "pray
  for us", the whole saint's name glows bright blue all at once, big, then slowly fades out.

**Implementation:**
- finaleTick step 3: the one-by-one "pray for us" words, their placement (beside the year, after
  the name, below the header) and their fade-out are gone. At the moment "pray for us" is spoken
  the name element gets the class finaleBlue: a four-layer blue text-shadow (up to 84px) that
  starts at full strength and eases to nothing over 3.4s (keyframes finaleBlueGlow). The name's
  own colour is not touched, so it simply returns to its usual white. The word-by-word gold glow
  as the name is spoken is unchanged. finaleReset (scrub back, swipe, close) removes the class.
- A custom [prayer] without "pray for us" behaves as before (no blue glow). The old .finalePray
  CSS rules are left in place, unused.

## v572 — 2026-10-11

**Ask:**
- After pressing Play, the move from the picture down to the first sentence is far too fast;
  make it smooth like the rest of the site.

**Implementation:**
- animateFollowScroll used a decelerating curve (full speed at the start) over 1.1s: on the long
  first move (~1000px) it covered about a third in the first 150ms, so the picture snapped into
  the corner. It now uses the site's ease-in-out curve (morphEase — gentle start, glide, soft
  landing), and the time grows with the distance: 650ms + 0.9ms per pixel, between 0.7s and 1.8s.
  Short line-to-line hops stay brisk; the long first move takes about 1.6–1.8s.

## v571 — 2026-10-10

**Ask:**
- Portrait: "pray for us" a bit larger, and to the right of the year when there's room.

**Implementation:**
- Portrait finale: "pray for us" goes on the year's line, right of the year, at 27px (was 22),
  sitting on the year's baseline, no leading comma. Room is measured to the corner picture (or the
  X); if it doesn't fit (a "Miracle" label, a long year), the v569 placements apply: after the
  name, else below the header. Landscape unchanged.

## v570 — 2026-10-10

**Ask:**
- Landscape: the close X is hard to hit. Make its target bigger than the X, and line the top of the
  X up with the top of the picture; a tap in the padding around it should close the article too.

**Implementation:**
- Landscape X: top -8px → -7.5px, so its lines start exactly level with the picture's top edge.
- Larger tap target: an invisible ::before on the button extends it 26px left and 22px down (about
  86 × 82 instead of 60 × 60). Not to the right — that's the picture, which must still flip.
  A tap anywhere in it is a tap on the button, so it closes the article.

## v569 — 2026-10-10

**Ask (also):**
- Play button a little bigger, and higher — it's close to the bottom gesture area.

**Implementation (play button):**
- 48 → 54px (icon 26 → 29px); bottom offset max(18px, safe area + 10px) → max(30px, safe area +
  26px): about 60px above the bottom edge on an iPhone, clear of the home bar. The space under the
  article grows 110 → 130px so the last lines still clear it.

**Ask:**
- When a saint's narration reaches the end, don't scroll up fast: fade out, reset to the start,
  fade back in — before the closing prayer's name is spoken. Then glow across the name word by
  word (Saint, then Andrew), and make "pray for us" appear and fade away.

**Implementation:**
- Finale (Saints with the closing prayer, while playing): when the last sentence ends, the article
  body fades out (.3s), jumps to the top, fades in (.35s) — inside the 1.2s pause before the
  prayer; follow-scroll is held off and the sentence highlight cleared.
- As the name is spoken, a soft gold glow passes over it one word at a time (each word brightens
  and settles back), then the header is restored exactly.
- As "pray for us" is spoken, the words fade in one by one in gold italics — on the name's own
  line after it (", pray for us") when there's room, otherwise underneath, clear of the header's
  gold rule — hold, then drift up and fade away. Positioned over the header, so nothing moves.
- Timing: the timing file's "prayer" {start, end, text} when present (recorder 2026-10-10 writes
  it); otherwise estimated — start = last sentence's end + 1.2s, end = recording end, and where
  "pray for us" begins from the share of characters. Scrubbing back into the story resets it; a
  swipe or close cancels it. A custom [prayer] without "pray for us" gets the fade and the glow.
- "pray for us" completes the name's line when it fits ("St. Joseph, pray for us"); otherwise it
  sits just below the header on a soft navy panel, lined up with the name, clear of the gold rule.

## v568 — 2026-10-10   (built on v566; v567 was skipped)

**Ask:**
- After listening to an article, the Listened button is dead; close and reopen the article and it
  works. Consistent.

**Implementation:**
- Reproduced: it happens after SWIPING to the article. During the slide the outgoing article's copy
  is still on the page with the same element ids, and the Review tools were wired with
  document.getElementById — so Listened (and Proof, Audio, Image, Flag, Fix, Approve/Delete) got
  their tap handlers on the copy, which is then removed. Same cause as v528/v537.
- The wiring block, listenedPaint() and rtRefreshStates() now use liveArtEl() (looks in the live
  #artBody first), so the live buttons and status lines are the ones wired and updated.
- Press feedback on the Review buttons: darker gold and a slight shrink while the finger is down
  (.rtDown), and a haptic tick on each tap — navigator.vibrate where supported (Android); on iPhone
  Safari (iOS 18+), by toggling a hidden <input type="checkbox" switch>, which plays the system
  haptic (no web vibration API there). Older iPhones simply get no tick.

## v566 — 2026-10-10

**Ask:**
- v565 was running but the timing-gap fix wasn't: two chats had each built v562–v564 from v561.
  Bring this chat's three changes onto the running v565 without losing anything from it.

**Implementation:**
- Built on v565 (other chat: v562 Paste-JSON pronunciation + ledger task, v563 X spacing, v564
  date on the Listened button, v565 image-path fix — all kept). Added this chat's:
  - Share row: icon bottom on the text baseline; the section headings' rule under "Share this
    article" (the "Report an issue" divider is dropped after it); "Miracle" in the year's gold.
  - Press-and-hold works on section headings too (no "Link to an entry" there).
  - Timing gaps: timings that don't match their sentence exactly are filled from the text between
    matched neighbours — paired by ≥ 75% shared words, then by position. Sync line shows
    "N/N sentences linked (x by word match, y by position)".

## v565 — 2026-10-10

**Ask:**
- In the select-images workflow I pick a final image but it never shows in the card: the saved
  path is Images/Saints/st-thomas-the-apostle-72.jpg and it overlaps the Images folder in Media
  Base Paths.

**Implementation:**
- `resolveAsset()` (the one place every image and audio URL is joined from the base + the saved
  path) now drops a leading folder from the saved path when the base already ends in that same
  folder (base ".../Images" + "Images/Saints/x.jpg" -> ".../Images/Saints/x.jpg"; case-insensitive,
  and only when the path has more after it), and collapses stray double slashes after the host
  (the saved base was "https://catholictimeline.org//Images"). Older entries that store a bare
  name ("Peter.jpg", "Saints/st-peter-claver-1654.jpg") resolve exactly as before, and the two
  "Images/..." entries that were doubled now load too. Saving the base paths also collapses
  accidental double slashes. No data was changed.

## v564 — 2026-10-06

**Ask:**
- The "Checked ✓ Oct 5" line under the green Listened button was too much and wrapped onto two
  lines. Put just the date on the green button itself.

**Implementation:**
- `listenedInner(on, when)` now adds a small `.rtWhen` date line under "Listened" inside the button;
  `listenedPaint()` and the initial render both pass the date; the line under the button is left
  empty (kept so the row's height doesn't change). `.rtListened.on` stacks its content in a column.

## v563 — 2026-10-06

**Ask:**
- With a picture docked in the article's corner, the close X was too close to the picture and
  often missed when tapped. Move it over some and down just a tad.

**Implementation:**
- FLY_ARTX_SHIFTED 104 → 114: the X's lines now end about 22px from the picture's left edge (v553 was
  30px, v554 was 12px — this is roughly halfway). FLY_ARTX_RISE 12 → 6: it sits about 18px below the
  sheet's top edge (v553 was 24px, v554 12px) — also halfway. Both constants only apply while the
  picture is docked; undocked/landscape positions are untouched. The tap box (60x60) is unchanged;
  the top-right share button rides along with the X as before.

## v562 — 2026-10-06

**Ask:**
- Send pronunciation fixes through the same Paste JSON box as everything else; it should see
  which table and which entries to change.
- Queue "Build source ledger" from Add Task, like the other per-entry services.

**Implementation:**
- Paste JSON now detects a top-level "pronunciation" array (like "patches"/"carloLinks").
  Ops: add / update / delete on a rule's exact string_to_replace, and "title" — which takes an
  entry id and the full announcement and writes the rule SpokenTitle:<id> (id must exist; add
  "delete": true to remove one). Defaults match the in-app editor: alias rule, case-sensitive,
  whole words; phrases go to the top, single words to the end; pause rules checked the same way
  the recorder checks them; single-character keys and the SpokenTitle: prefix on add/update are
  refused. Everything in one paste is one read-change-write of the rules file on GitHub (one
  commit, retried if the file changed). Each op gets its own result line. Needs the GitHub
  token; entries in the same paste stay staged as before, but the pronunciation commit is
  immediate (same as the in-app editor).
- lpUpdateRules(): a mutate function may return false to mean "nothing changed, don't write".
  Existing callers return nothing, so they behave as before.
- New service in Add Task: "Build source ledger" (ledger-build, scripts/services/ledger-build.mjs).
  One task per entry like the other batch services; payload {force} only — it does NOT write
  qc.ledger into data.json (writeQc stays off), so "already built" is read from finished
  ledger-build tasks, and the service itself skips an unchanged article cheaply.
  The checkbox is "Rebuild ledgers already built".

## v561 — 2026-10-06

**Ask:**
- After the year, just "Miracle" (drop "Eucharistic"), bigger and thicker.

**Implementation:**
- Label now "Miracle", 19 → 24px (27px when there's no year), semi-bold (600) italic.
- Google Fonts request adds EB Garamond italic 600 (1,600) so the bold italic is the real face,
  not one the phone imitates.

## v560 — 2026-10-06

**Ask:**
- Carlo Acutis heading: "St. Carlo Acutis's Exhibition".

**Implementation:**
- Heading now "St. Carlo Acutis\u2019s Exhibition" (no "See").

## v559 — 2026-10-06

**Ask:**
- "Work" → "Exhibit" in the Carlo Acutis heading.

**Implementation:**
- Heading now "See St. Carlo Acutis\u2019s Exhibit".

## v558 — 2026-10-06

**Ask:**
- Put "See St. Carlo Acutis's Work" in the section-heading font above the graphic, spaced like
  the other sections.

**Implementation:**
- The Carlo exhibition block opens with a regular section heading (.arth) "See St. Carlo
  Acutis\u2019s Work" — same lettering, gold rule and spacing as every other heading — and the
  graphic follows as its content. The small caption under the graphic is removed.

## v557 — 2026-10-06

**Ask:**
- "Share this article" in the same font as the section headings, ending with the share icon
  (no circle), the icon slightly bigger.

**Implementation:**
- Share row text "Share this article" in the .arth heading style (Cinzel, 15px × text size,
  .14em letter-spacing, gold capitals), icon after the words, no circle, 22 → 25px. Still one
  button for the whole line.

## v556 — 2026-10-06

**Ask:**
- Eucharistic miracles: after the year, "Eucharistic Miracle" in gold italics; after the name, the
  country ("Scala, Italy") — left off when the name would no longer fit on one line.

**Implementation:**
- Article header for type 'u': a gold italic "Eucharistic Miracle" label (smaller than the year)
  beside the year (alone when there's no year), and ", <country>" after the name unless the name
  already contains it.
- fitHeaderPlace() hides the country when the name would then take more than one line; re-checked
  after fonts load and on resize/rotation (landscape is wider). Uses the live header, so swipes work.

## v555 — 2026-10-06

**Ask:**
- Landscape: the first time a card is shown (rotating to landscape, or opening another card),
  start on the info side and turn to the picture after 1.5 s; turn a bit slower; tapping the
  right side turns the card to the right, the left side to the left.

**Implementation:**
- The card keeps one running angle (data-angle): the picture is rotateY(angle), the back
  rotateY(angle − 180), so both faces always turn together. A tap on the right half adds 180°
  (rotateY(+) sends the right edge away — the pressed side goes down), the left half subtracts
  180°, from either face. A link on the back still opens instead of turning.
- Turn .55s → .9s, ease-in-out.
- landCardIntro(): when a card with a picture and facts first shows in landscape (after each
  article draw, and on rotating into landscape), it is set to the info side without animation,
  then turned to the picture after 1.5 s. Once per entry until another entry has been shown; a
  tap during the wait cancels the automatic turn.

## v554 — 2026-10-06

**Ask:**
- "AD 0" has to go: when the year is 0, show no year. The close X should tuck right and up, equally
  close to both edges (the sheet's top and the corner picture).

**Implementation:**
- fmtYear() returns nothing for year 0 (or no year), everywhere a year is shown; the article
  header leaves the year out entirely.
- With the picture docked in the corner, the X now ends 12px from the picture's left edge and 12px
  below the sheet's top edge (was ~30px and ~24px): FLY_ARTX_SHIFTED 122 → 104, and it rises 12px
  as the picture docks. Its inline top is cleared when undocked, so landscape's own position stands.

## v553 — 2026-10-06

**Ask:**
- Remove the glow around the play button; make its border thinner, the same thickness as the
  close X.

**Implementation:**
- The gold glow for recorded narration (.audioBottomBar.recorded) is gone; the button keeps only a
  faint dark shadow so it stays readable over text.
- Ring 2.5px → 1.6px, matching the X's lines (its 1.5-unit stroke drawn at 26px = 1.63px), drawn
  as an inset box-shadow so browsers don't round it down to 1px as they do thin borders.

## v552 — 2026-10-06

**Ask:**
- Remove the speaker next to the name (unused, sometimes fails, confusing). Move Share from the
  top to the bottom of the article with text next to it. Landscape: X a little to the right and
  up, nearer the picture. Play button slightly smaller.

**Implementation:**
- The name's speaker button (ahSay) is no longer drawn; its wiring was already guarded.
- Top-corner share button hidden; a share row now sits under Sources & Further Reading on every
  article (above the Review tools and "Report an issue"): share icon + "Share this article with a
  link", same shareEntry() as before.
- Landscape X: 12px further right (toward the picture) and 8px higher.
- Play button 56 → 48px, its ▶/❚❚ 30 → 26px (all orientations).

## v551 — 2026-10-06

**Ask:**
- Landscape: the picture and the flipped card are the same width for every entry (wider pictures
  are cropped at the sides). The story on the left leaves out Quick Facts, since they're on the
  card. With no picture, just the card on the right and the story scrolling on the left.

**Implementation:**
- One fixed right-hand column in landscape: --landCardW = min(42vw, (screen height − 32px) × 3/4),
  a 3:4 card at full height. The picture fills it (object-fit: cover, centred, so a wide picture
  loses its sides); the text column, close/share buttons and card back all use the same width
  (were the picture's own measured width, so every entry differed).
- The flip card is now for everyone (was Review Mode only); the story hides Quick Facts (heading
  and box) whenever the card shows them.
- No picture: the prayer card itself sits in the column, face up, no flip (replaces the old navy
  half-width facts column). No picture and no facts: the story uses the full width, as before.
- Landscape opening: a timeline tap (showDetail) opens the full article directly instead of the
  half-height teaser; rotating to landscape while the teaser is up expands it. The sheet rises and
  lowers on one gentle ease-in-out curve (.8 s both ways, was .64 s quick-start up and a .19 s snap
  after a flick down); a flick down now closes at that same smooth pace. Portrait unchanged.

## v550 — 2026-10-06

**Ask:**
- Make the back of the landscape flip card look like a prayer card: gold band with the name,
  cream body, bold labels with the values under them (Tom's mockup).

**Implementation:**
- Card back (landscape, Review Mode): gold gradient band with the entry's name in serif small
  capitals (was "At a Glance"); cream body; each fact as a bold, letter-spaced sans-serif label
  with its value on the line below in regular sans, no row lines; links dark gold. Scrolls inside
  as before. Portrait unchanged.

## v549 — 2026-10-06

**Ask:**
- Listened starts gold; checked, it turns green with a checkmark. "Mark it good" buttons sit under
  the action they confirm (a future Proofed under Proof).

**Implementation:**
- Second row is positioned by column: Listened under Audio (column 2), Fix under Flag (column 4);
  columns 1 and 3 are left free for future check buttons (Proofed under Proof, etc.).
- Listened: gold with just the word when unchecked; checked, green with a ✓ in a white badge on its
  top-right corner (keeps the word's full width); the date stays on the line under it.

## v548 — 2026-10-06

**Ask:**
- Make the wide "Fix a pronunciation" and "Listened" buttons the same size as Proof / Audio /
  Image / Flag. Remove triple-tap for creating links (press-and-hold does it now).

**Implementation:**
- Review Mode tools: a second row of the same four-column grid holds "Fix" (opens the
  pronunciation page, as before) and "Listened"; the Listened state shows on the line under it like
  the others ("Checked ✓ Oct 5"), and the button turns green when set.
- Triple-tap on story text no longer opens the link picker; press-and-hold opens the
  pronunciation view, which has "Link to an entry".

## v547 — 2026-10-06

**Ask:**
- Press-and-hold sometimes starts the narration; pause it automatically when the dialog opens.

**Implementation:**
- Opening the picker (hold or triple-tap) pauses narration with stopAudioPlaybackInPlace() (keeps the
  position, resets the play button). While the picker is open, a 'play' on the narration is paused
  again at once — that catches the tap / double-tap that can follow a hold, whatever starts it.
  The guard is removed when the picker closes; narration stays paused until Play is tapped.

## v546 — 2026-10-06

**Ask:**
- Progress: remove "Pronunciation re-record" and "Closing prayer (Saints)" — no longer needed.

**Implementation:**
- Both rows removed from PROGRESS_ROWS (Manage → Progress and Export's Status). Progress now shows
  Proofread, Audio recorded, Images, Pronunciation checked. The services themselves are untouched.

## v545 — 2026-10-05

**Ask:**
- Drop "how to pronounce" from the YouTube search — the plain name gives better results.

**Implementation:**
- The YouTube link searches for just the word or phrase in the box.

## v544 — 2026-10-05

**Ask:**
- A blue YouTube link in the pronunciation view, for researching how a name is said.

**Implementation:**
- "YouTube" added to the links row (Type it · Add a pause after · Link to an entry · YouTube), a
  plain link opening a YouTube search for the word or phrase in the box (v545: without "how to pronounce") in a new
  tab. Its address follows the phrase as it's widened with ← →.

## v543 — 2026-10-05

**Ask:**
- A "pronunciation checked" setting (yes/no) and a button to set it once I've listened to the
  whole article and it's perfect. Recording clears it until I listen again. Show it on the status
  page, and drop the long-sentences row there (the rewording is done).

**Implementation:**
- Stored as `qc.pronChecked: true` (+ `qc.pronCheckedAt`, the date), next to `qc.proofread`, and
  saved through publishReviewAction like the other Review Mode actions.
- Review Mode: a full-width button under "Fix a pronunciation": "Listened — pronunciation is
  perfect"; when set it turns green, "✓ Pronunciation checked (Oct 5)". Tapping again unchecks
  (asks first). Only for an article with its own recording — an older recording found by v540
  doesn't count.
- Cleared on recording: tapping Audio clears it on this device at once; the recorder
  (audio-generate.mjs) also deletes qc.pronChecked/pronCheckedAt whenever it records, however the
  recording was started, and that lands in the same commit.
- Manage → Progress: "Long sentences" row removed; new row "Pronunciation checked" (recorded
  articles you've listened to and signed off). Rows without a service get no "Batch add…" button.

## v542 — 2026-10-05

**Ask:**
- St. Columba is recorded (file and link there, "Recorded ✓") but no play button shows.

**Implementation:**
- Cause: a load failure is final for the session (v488 hides the bar while audioBroken). Right after
  a recording, the site serves the new MP3 a minute or two after GitHub has it (deploy lag), so the
  first load 404s and the button never comes back. (In Review Mode the "Audio unavailable" note
  sits below the review tools, off the bottom of the screen.)
- On a load error the player now retries before giving up: first the same file straight from
  GitHub (raw.githubusercontent.com, when this device has GitHub set up — the route the Review
  screen's player already uses), then the site again after 20 s and after 60 s. While retrying the
  bar stays hidden and the Review Mode note says "retrying…"; on success the bar appears. Only when
  every try fails does it stay hidden with the note.
- Swipe fix: the play bar's reveal latch survived a swipe and its scroll check returned early once
  latched, so the bar kept the previous article's state (shown on an article with no audio). A
  swipe now resets the latch, and the scroll check refreshes the bar even when latched.

## v541 — 2026-10-05

**Ask:**
- The older recording plays, but no play button shows.

**Implementation:**
- updateAudioBarPresence() shows the bar only when entryNarrated() is true, and that checked the
  entry's own audio link — blank for these articles. entryNarrated() now also counts an older
  recording found by v540 (audioPlayFallback) once its player is loaded in that host.

## v540 — 2026-10-05

**Ask:**
- While articles wait to be re-recorded (their audio link was cleared by the date fix), play the
  recording still sitting at audio/<Type>/<id>-v*.mp3 even though the link is blank.

**Implementation:**
- An article with no audio link checks for `audio/<folder>/<id>-v1..v8.mp3` (then .wav) in
  parallel — through GitHub when this device has it set up, otherwise the site — and takes the
  highest version found (not "stop at the first gap": a re-recorded article may only have -v3
  left). The timing file is the same name with .json.
- Playback only: the found link lives in a separate in-memory map and the article is drawn from a
  copy with it filled in. The entry itself keeps its blank link, so a save never writes the old
  link back and the article still counts as needing a recording. Once a new recording sets the
  real link, that is used. Checked once per article per session.
- The check runs when an article is drawn (open, swipe, link); when it finds a file and that
  article is still open and not playing, the article is redrawn so the player appears.
- Review Mode shows a line under the player: "Older recording — this article still needs a new
  one."

## v539 — 2026-10-05

**Ask:**
- Remove the vote circles, show the models as pills, drop "(now)", sans-serif fonts, bold where
  needed, small text a bit bigger.

**Implementation:**
- Opinion rows: no vote badge; each model is a pill (Kokoro, Claude, OpenAI, Gemini) and "in the
  box" is a green pill — the vote is the number of pills on a row. "Kokoro (now)" -> "Kokoro",
  also in the syllable lists' known-pronunciation labels.
- The whole picker (pronunciation view, pause, link search) uses the system sans-serif font
  (-apple-system / SF Pro on iPhone), including the large syllables and the phrase box; versions
  and pills bold; notes 13 -> 15px, hints/source lines 13 -> 14.5px, links 15 -> 16px. Long error
  lines (e.g. Gemini "high demand") clipped to two lines.

## v538 — 2026-10-05

**Ask:**
- With Claude, OpenAI and Gemini answering, Cancel and OK were pushed off the screen. Put the same
  answers together in one row with a count, so a vote is visible at a glance.
- With several words, the arrows only move the stress in the boxed word — how do you box another?

**Implementation:**
- The panel scrolls inside itself (overflow-y:auto) and the Cancel/OK row is sticky at its
  bottom, so the buttons are always on screen however much is above them.
- Opinions grouped by SOUND (respelled to Kokoro sounds and compared, so "SEHK-uhnd" and
  "SEH-kuhnd" agree): one row per distinct answer, a vote badge (● 3), who said it
  ("Claude · OpenAI · Gemini"), the version, and one line: the pick when they share one, plus the
  first note (clipped to one line). Kokoro's reading takes part in the grouping, so agreement with
  the current narration shows; the answer already in the box is marked. Waiting and failed
  services are one short line each.
- Kokoro's row now shows what the narration actually says — spelling rules and saved fixes
  applied ("II" -> "the second"), not Kokoro's raw reading ("eye-EYE").
- Several words: tapping a word that isn't boxed boxes it (its syllable lists are inactive until
  then), so the arrows act on it. One-syllable words have no stress to move and open their list
  directly. A hint under the arrows says so when there's a choice.

## v537 — 2026-10-05

**Ask:**
- Screenshot: "Sentence sync: …" stays on the placeholder (Gregory VII, reached after a link and a swipe).

**Implementation:**
- Same cause as v528, missed there: during a swipe the outgoing article's clone keeps its inner
  ids, and wireSentenceCues() found the status line with getElementById('apCueStatus') — the
  clone's. "Loading…" and the result were written into the clone (then removed), so the new
  article kept the "…" placeholder even when its sentences were linked.
- The status line is now looked up in the live article (liveArtEl) every time it's written —
  also after the fetch, so a redraw during loading can't strand it either.

## v536 — 2026-10-04

**Ask:**
- In the pronunciation view, a box with each source's try at the word — Claude, OpenAI, Gemini,
  Kokoro — and which option it would pick. Asked live from the phone, with keys stored on it.

**Implementation:**
- Manage → Import → "Pronunciation opinions (AI keys)": an API key and a model for Anthropic
  (default claude-sonnet-5-5), OpenAI (gpt-6-luna) and Google Gemini (gemini-flash-latest). Saved as
  you type, in this browser only (localStorage "ai-keys"), like the GitHub token; never in the
  file or the repo.
- Opinions box under the syllables: "Kokoro (now)" at once from words.json/story, then one row per
  service that has a key, asked in parallel straight from the phone (Anthropic with the
  direct-browser-access header, OpenAI chat completions JSON mode, Gemini generateContent JSON).
  Each gets the word or phrase, its sentence, and the known options lettered (current, your fix,
  reference, hint, Wiktionary, Kokoro now), and returns its own respelling + IPA + the option it
  picks + a short note. A row shows the respelling, "picks: …" and the note; tapping it puts that
  respelling in the box. 25 s timeout per service; errors shown on the row (e.g. "key refused").
  Answers are cached per service + model + phrase for the session; widening the phrase asks again.

## v535 — 2026-10-04

**Ask:**
- Press-and-hold gives just part of the word; a Roman numeral isn't shown as "the third"; the
  stressed syllable should be in capitals as well as bold and underlined.

**Implementation:**
- Word splitting (LP_WORD_RE) used letter ranges that stop at "ÿ", so Polish/Czech/Hungarian
  letters (ł, ś, ż, č, ő…) split a word ("Wojtyła" -> "Wojty" + "a"). Now any Unicode letter or
  accent mark (\p{L}\p{M}).
- Lifting the finger after a hold could land on a syllable in the view that just opened and open
  its list (iOS opens a list on touch end). The syllable lists ignore touches for 0.6 s after the
  view opens.
- The view applies spelling rules before showing the sounds: a word with a spelling rule and no
  sound fix shows what's spoken ("III" -> "the third" -> thuh · THERD; "St." -> Saint). Hyphenated
  spoken words are split ("twenty-third"). Pause rules are no longer loaded as fixes (one for the
  same words could hide a sound fix).
- Stressed syllable shown in capitals as well as bold and underlined.

## v534 — 2026-10-04

**Ask:**
- Holding "difficult" showed the typing box, not the syllable view. And make these utility screens
  white with black text instead of blue and gold.

**Implementation:**
- Cause: the view only knew pronunciations from saved fixes and the pronunciation story, which
  covers the hard names — an ordinary word had nothing, so it fell back to typing.
- The story workflow now also writes pronunciation/story/words.json: Kokoro's own reading of every
  distinct word in the articles (~16,000 words, ~0.4 MB). The app loads it (fresh from GitHub, else
  the site copy) when the view first opens, waits for it, and starts any word from it ("As it's
  said now"); it's also a known pronunciation in the lists.
- Until that file exists (or for a word not in it), lpSyl.guess() builds a first guess from the
  spelling — vowel groups to syllables, consonant clusters split (blends and digraphs kept),
  doubled letters once, silent final e (lengthening only after one consonant), -tion/-sion/-ture
  units, stress on the first syllable except -tion/-ic (the one before) and long Latin endings
  (third from last) — labelled "A guess from the spelling — adjust it". So the syllable view
  always appears; typing is never forced.
- The picker (pronunciation view, pause, link search) is now white with black text: dark buttons,
  blue links, stressed syllable underlined in black, green "Already fixed", red errors.

## v533 — 2026-10-04

**Ask:**
- Holding a word should show: the word or phrase large, the pronunciation as syllables with the
  stressed one underlined, arrows to move the stress, each syllable tappable for its list —
  pick and go, OK commits, Cancel cancels.

**Implementation:**
- Press-and-hold now opens straight into the pronunciation view (triple-tap still opens the link
  picker). The word/phrase stays large at the top with ← → to widen it; the pronunciation is shown
  as large syllables, stressed one underlined in gold, each a native list (as v530/v531); ◀ ▶ below
  move the stress.
- No keyboard unless needed: the typing box is hidden behind a small "Type it" link (or shown at
  once when nothing is known about the word), and the panel only moves to the top while typing.
- Cancel closes; OK saves and closes in one step, with a "Saved ✓" message. Small links below:
  Type it, Add a pause after (Back returns to the pronunciation view; OK saves and closes), Link to
  an entry (the old picker view).
- Widening the phrase with ← → refills the syllables for the new phrase.

## v532 — 2026-10-04

**Ask:**
- Screenshot: the picker at the top was cut off — no Spell/Pause buttons, no Cancel/OK, the
  "Link this text to" heading half under the status bar.

**Implementation:**
- Cause: at the top, the picker was sized to the visible area while the keyboard was up, and only
  re-sized on visualViewport resize/scroll events, which iOS doesn't reliably send (notably in the
  home-screen app) when the keyboard closes. The box kept the small keyboard-time height and
  scrolled its own content, hiding the bottom and pushing the heading up.
- While the picker is open, lpFitViewport now also runs every 250 ms (cheap; it only writes when
  something changed), and on focusout and window resize. With no keyboard (visible height at
  least 85% of the window) the size limits are removed and the box scrolls back to its top; with
  the keyboard up it fits the visible area as before.

## v531 — 2026-10-04

**Ask:**
- Once a syllable is picked, narrow the other syllables' choices: (1) by the pronunciations
  already known for the word, (2) by the language the pick reveals.

**Implementation:**
- (1) Known pronunciations: the pronunciation story now saves every candidate per word
  ("cands": reference list, Claude's hint, Wiktionary, Kokoro — listener-level duplicates
  removed). Each syllable's list starts with a "Known pronunciations" group: that syllable as said
  by every candidate that agrees with the syllables you've picked (all candidates before any pick),
  labelled by source (your fix, reference, hint, Wiktionary, Kokoro now). Candidates whose
  syllable count differs from the box are skipped. The usual choices follow under "Other
  possibilities".
- (2) Language: each choice is tagged with the languages that read the letters that way (w→v and
  j→y Polish/German/Dutch, j→h Spanish, soft c→ch Italian, z→ts Italian/German, a→"a"/"ay",
  i/y→"eye", u→"yoo" English). The syllables you picked from a list set the profile (what they agree
  on); the other lists drop choices from other languages. No picks, or picks that disagree: nothing
  is narrowed. Typing in the box clears the picks.
- Old story files (no "cands") still work: Kokoro's reading is used as the only candidate.

## v530 — 2026-10-04

**Ask:**
- When the sounds are right but the stress is wrong, pick the stressed syllable with arrows
  instead of retyping.
- The picker sits at the bottom, the keyboard covers it, and the screen shifts back and forth
  while typing.

**Implementation:**
- Spell it yourself shows the respelling as syllable chips with the stressed one highlighted
  ("kar · PEN · ter"); ◀ ▶ move the stress.
- Tapping a chip opens the phone's own list of the realistic alternatives for that syllable, each
  shown as the whole word ("kar-PIN-ter"), plus "Stress this syllable". lpSyl matches the written
  vowels to the syllables (silent final e dropped; a vowel run split where needed — Nicaea keeps
  Latin "ae", Santiago splits "ia") and offers only what those letters can say (a: a/ah/ay/aw/uh;
  ae: ee/eh/ay/eye; au: aw/ow/oh; r-coloured sets before r; "uh" for unstressed syllables), plus the
  consonants the spelling allows (ch: ch/k/sh; th: th/t; j: j/y/h; Polish w: w/v; c and g soft only
  before e/i/y; s->z only between vowels; ł stays w). Choices are compared by sound (no "pen" and
  "pehn" twice) and must stay one syllable. If the letters can't be matched, common vowel swaps for
  that syllable are offered instead. At most 7 per syllable. Each change rewrites the box
  and "Will say:". With several words, the arrows act on the word last touched (default: the first
  word of more than one syllable).
- The box starts from how the word is said now: the saved fix if there is one, otherwise Kokoro's
  own reading from the pronunciation story (pronunciation/story/story.json, read fresh from GitHub,
  else the site copy), word by word for a phrase. Pre-filled: no keyboard pops up. Empty: the
  box is focused for typing. A line says where it started from. Round trip sounds → respelling →
  sounds checked on 20 typical words: identical apart from notation clean-ups (Kokoro's "Y" for
  "ɔɪ", one primary stress per word, stress mark on the vowel, secondary stress dropped).
- "Will say:" keeps the syllables as typed and shows each as the converter reads it (picking "zah"
  shows "NA-zah-ruhth", not the same sounds re-divided as "NA-zar-uhth").
- Keyboard: whenever the picker needs typing (Spell it yourself, or tapping the search box) it moves
  to the TOP of the screen and stays there until closed, so the keyboard opens below it; its height
  follows the visible area (visualViewport) so nothing is hidden, and the field is focused with
  preventScroll so iOS doesn't shift the page.

## v529 — 2026-10-04

**Ask:**
- In Review Mode, press and hold a word to open the triple-tap picker.
- In the picker: "Add a pause after" that picks enough neighbouring words to make the phrase
  unique, then OK to save. And skip the slow pronunciation page: type the respelling yourself,
  see it corrected, OK to save — no need to play it.

**Implementation:**
- Press and hold (0.5 s, pointer events) on story text in Review Mode (owner) opens the picker at
  that word; moving more than 10 px, lifting, or scrolling cancels. The click that follows a hold
  is swallowed (no pause/seek/triple-tap), the Android long-press menu is suppressed, and Review
  Mode turns off iOS's own text selection/callout on the story text. Triple-tap still works.
- The picker's "Mispronounced" button is replaced by two: "Spell it yourself" and "Add a pause
  after". Each opens a panel in the picker (link search hidden) with Back / OK.
- Spell it yourself: types a lector-style guide (KRAH-koof); "Will say:" shows it back after the
  same conversion the pronunciation page uses (guideToPhonemes copied from pronounce.html, then
  lpGuideOf). OK saves { type:"alias", kokoro_ipa } for the phrase (← → widen it; a trailing 's is
  dropped, as for the "Already fixed" check), same placement rules as pronounce.html.
- Add a pause after: the pause goes after the last word of the phrase. The app grows the phrase,
  next word first then alternately right/left, never across a sentence end, until it occurs once
  in all articles (exact text, word boundaries, as the recorder matches). It shows the rule
  ("the faith Mary" → "the faith, Mary") and how many places it would apply; OK saves
  { type:"pause", string_to_replace, pause_after }. Refuses where a comma/stop is already there.
- Saves read-modify-write the rules file through the GitHub API (retry on conflict). Pause rules
  count toward the re-record list like spelling rules.
- Recorder (audio-generate.mjs) understands pause rules: a comma is spoken after pause_after
  wherever the whole phrase appears, without consuming the phrase, so sound fixes inside it
  (e.g. Kraków) still apply.

## v528 — 2026-10-04

**Ask:**
- The audio timing file doesn't load when you reach an article by swiping left/right (or by link).

**Implementation:**
- Cause (swipe): slideArticleTo() clones the outgoing article for its 0.5 s slide-out, and the clone
  keeps the inner ids (#artStoryText, #artSticky, #artFactBox) — only #artBody's own id is removed.
  The timing file usually arrives inside that half-second, and getElementById('artStoryText')
  found the clone first, so every sentence marker landed on the clone, which is then removed:
  cues loaded (e.g. 40/46 linked) but 0 sentence spans in the visible article — no highlighting,
  no tap-to-seek, no follow-along.
- New liveArtEl(id) looks inside the live #artBody first and falls back to getElementById; used
  for every lookup of an id inside the article body (artStoryText, artSticky, artFactBox), so
  nothing reads or writes the slide-out copy. The clone keeps its ids so it still looks right while
  sliding.
- Link path tested (openArticle, no clone): timing loads and marks sentences as on a normal open.

## v527 — 2026-10-02

**Ask:**
- While narration plays the text jitters: follow-along holding the sentence and the line snap
  aligning the top line pull back and forth (worst in landscape). Let the snap win — a slight
  adjustment, then stop pulling.
- Flip card: remove the "Facts" tab and the "Picture" button; let people discover it. Tap the
  picture to flip, tap the back to flip back; touching and scrolling doesn't flip.

**Implementation:**
- Cause: snapToLineBoundary runs after every scroll event, including follow-along's own
  animations, and aligns to the header's visible bottom; ensureActiveCueVisible (run on every
  timeupdate) wanted the sentence 16px below the header's offsetHeight. The two targets differed by
  a few px, so each undid the other several times a second.
- snapSafeTop() is now shared, and predictSnapTarget() works out where the snap would settle for
  any scroll position (same rules: story lines on the paragraph's line grid, headings/fact rows to
  their top). followAudioSection and ensureActiveCueVisible glide straight to that spot, so the
  snap has nothing left to correct.
- ensureActiveCueVisible only moves when the spoken sentence is actually cut off or off screen
  (measured against the same safe top), never to restore a preferred margin.
- Flip card: tab and back button removed. Tapping the picture turns it over; tapping anywhere on
  the back (except a link) turns it back. A scroll is not a tap, so scrolling the facts never flips.

## v526 — 2026-10-02

**Ask:**
- In landscape (Review Mode only, to try it out), tapping the picture should flip it over like a
  prayer card, with Quick Facts on the back, and there should be an obvious way to flip it back —
  tapping text isn't obvious, and the facts may need scrolling.

**Implementation:**
- With Review Mode on, an entry with a picture and Quick Facts builds the landscape side picture
  as a two-sided card (#artLandCard.canFlip): the existing #artLandImg is the front, a new
  .artLandBack (same position and size, using --landImgW) is the back.
- Front: a small "Facts ↻" tab in the bottom-right corner shows it turns over; tapping anywhere
  on the picture flips it (no delay — double-tap does nothing on the landscape picture).
- Back: "At a Glance" heading with a "↺ Picture" button beside it; only that button flips it
  back, so the facts scroll freely (touch-action:pan-y) and links work.
- 0.55 s 3-D turn: each face carries its own perspective(), backface-visibility:hidden; the
  hidden face gets pointer-events:none so it never catches taps.
- Taps on the card never pause narration (they stop at the card) and never start a close-drag
  from the back. Every new article opens picture-side up. Portrait and non-Review visitors are
  unchanged.

## v525 — 2026-10-01

**Ask:**
- Turning the phone sideways and back made the text bigger, and it stayed big. Turn that off.

**Implementation:**
- iOS Safari enlarges text by itself in landscape unless the page opts out, and often doesn't undo
  it (or a zoom that came with it) on returning to portrait. html now sets
  -webkit-text-size-adjust:100% / text-size-adjust:100%, so only the Font Size setting changes text
  size. After every rotation (orientationchange, and the orientation media query as a backup) the
  existing resetPageZoom() runs once the layout settles, snapping any leftover zoom back to normal.
  Pinch-to-zoom stays available.

## v524 — 2026-10-01

**Ask:**
- When a triple-tapped word has already been fixed, say so right in the picker and show how it is
  said, so there's no need to open the pronunciation page just to check (no sound, just the guide).

**Implementation:**
- The triple-tap picker shows "✓ Already fixed — said KRAH-koof" above the button when the word or
  phrase (whatever the arrows have widened it to) has a saved fix, and the button then reads
  "Change the pronunciation". A spelling-only rule shows "said as …". The fixes are read fresh from
  GitHub (the stored token) each time the picker opens, falling back to the site copy, so a fix saved
  a moment ago shows up. The readable guide uses the same converter as pronounce.html (lpGuideOf).

## v523 — 2026-10-01

**Ask:**
- Every Settings item on one line: the Browser voice row had a full-width drop-down under its label
  and a paragraph of explanation below it.

**Implementation:**
- The row now reads "Browser voice … Samantha ⌄" on one line like the others (the chosen voice's
  short name, in the same black as the version number, with a small down arrow). The native select
  is laid invisibly over the whole row, so a tap anywhere on it opens the phone's own picker. The
  explanatory note (#ttsVoiceNote) is gone.

## v522 — 2026-10-01

**Ask:**
- A quick way from the triple-tap picker to the pronunciation page, with the tapped word already
  selected.
- Coming back from the pronunciation page dropped Review Mode and Owner Tools, so the title had to
  be tapped five times again on every round trip.

**Implementation:**
- The triple-tap picker has a full-width "Mispronounced — fix this word" button. It opens
  pronounce.html?id=<entry>&word=<phrase>&n=<k>, where the phrase is whatever the picker shows
  (the arrows can widen it) and k says which occurrence was tapped (counted over the article's
  story text the same way pronounce.html v10 counts it), so the page selects that exact word.
- The five-tap unlock is now remembered for the browsing session (sessionStorage 'owner-session'):
  it survives the trip to the pronunciation page and back, and reloads, and is still forgotten
  when the tab or installed app is closed, so a borrowed device doesn't stay unlocked. Review Mode
  was already remembered; it was only hidden because the unlock was lost.

## v521 — 2026-10-01

**Ask:**
- Slow the closing prayer down a little (0.9).

**Implementation:**
- New "Prayer speed" setting next to Speed in Voice & pacing settings (default 0.9), saved on the
  device and sent with each recording task as prayerSpeed. The recorder reads the prayer at that
  speed and everything else at Speed (audio-generate.mjs, tts-kokoro.mjs and kokoro_synth.py now
  allow a speed per piece).

## v520 — 2026-10-01

**Ask:**
- Tapping a sentence to start there always cut off its first word.

**Implementation:**
- seekToCue() jumped to the exact start of the first word, and the phone's audio takes a moment to
  start, so the word's beginning was lost. Recorded audio now starts up to 0.35 s early, inside the
  silent pause before the sentence, but never before the previous sentence's end (so nothing of it
  is heard). The tapped sentence stays highlighted through that lead-in (cueSeekHold). The browser
  voice is unaffected (its "time" is a sentence number).

## v519 — 2026-10-01

**Ask:**
- Be able to tweak the gap between sentences and the space before section headings.

**Implementation:**
- Manage → Import → Voice & pacing settings now has four clearly named pauses, in the order they
  happen in a recording: "Pause after the name" (new, default 1300 ms), "Pause after a heading"
  (was "Heading Pause", 500), "Pause between sentences" (new, 200) and "Pause before a new section"
  (was "Section Pause", 700). All are saved on the device and sent with each recording task
  (titlePauseMs / sentencePauseMs added to the payload); audio-generate.mjs reads them, 0 allowed.

## v518 — 2026-10-01

**Ask:**
- A small speaker icon after the name at the top of an article that says the name (hard saints'
  names especially), taken from the article's own recording, without "pray for us".
- A custom closing prayer per article: end the text with "[prayer] Holy Mary, our Blessed Mother,
  pray for us." It is spoken at the end but never shown; without it, the default is used.

**Implementation:**
- Recordings (audio-generate.mjs, same date) now start with the article's name, then a 0.8 s pause,
  and store where the name ends as entry.audioTitleEnd. The header shows a speaker button when the
  entry has it; tapping plays the recording from 0 to that point on its own player (pausing the
  narration if it's playing).
- "[prayer]" and everything after it is left out of what readers see and of every count/check:
  readingEntry() feeds the article view, articleStats, the 40-word check, the longest-sentence count
  and Progress. The shared SentenceRules block is untouched (it must match the server copy). The
  browser voice ends with the custom prayer when there is one, else the saint default as before.
- syncAudioStatusFromGitHub() also copies audioTitleEnd with a new recording's link.

## v517 — 2026-10-01

**Ask:**
- Recorded Blessed Virgin Mary from the Audio button; the MP3 landed on GitHub but the article
  didn't pick up the new recording.

**Implementation:**
- The recorder commits the MP3, its timing file and data.json (with the new audio link), but an
  app that was already open never re-read data.json, so the article kept showing no recording
  until a full restart. Now, whenever the task list shows an audio task as done whose link this
  session doesn't have, the app pulls the links from GitHub (syncAudioStatusFromGitHub, retried
  for about a minute) and redraws the open article so the player appears — unless something is
  already playing.
- If the link still isn't in data.json after that, the line under Audio says "Recorded, but the
  link didn't save" instead of "Recorded ✓", so a missing link is visible instead of silent.

## v516 — 2026-10-01

**Ask:**
- The Audio button (and Proof, Image) looked greyed out or did nothing when tapped. A tap should
  visibly register, a status should show under the button ("Recording…"), and tapping again
  should never cause a problem.

**Implementation:**
- Root cause of both problems: the saved settings were only loaded into their fields when the
  Manage panel was opened. After a fresh start the Voice field was empty (Audio greyed out) and so
  were the GitHub fields (every Proof/Audio/Image tap failed the "GitHub set up?" check, with only
  a small note at the bottom). prefillGh() and prefillAudioGen() now also run at startup.
- Proof / Audio / Image are never disabled. Each has its own status line underneath, worked out
  from that article's latest task (Queued, Recording…, Proofreading…, Making images…, Ready to
  review, Recorded ✓, Failed — tap to retry) and refreshed whenever the task list reloads,
  including after Clear all and deleting a task. A tap flashes the button and shows "Sending…".
- Tapping again while a task is queued or running doesn't add a second task: it shows the status
  and nudges the run (runs the queued task now). Blocked taps say why under the button (pick a
  voice, a sentence over 40 words, no GitHub token). Every error is caught and shown there.
- Opening an article in Review Mode loads the task list in the background if it hasn't been
  loaded yet this session, so the statuses are right without visiting Automation first.

## v515 — 2026-09-30

**Ask:**
- Find mispronounced names faster: play a silly story full of the hard names, flag only the ones
  that sound off, and work on just those.

**Implementation:**
- New first button in Manage → Import: "Listen for mispronunciations" (opens pronounce.html on its
  new Listen tab, v7). The story itself is built and recorded by the new "Pronunciation story"
  GitHub workflow (scripts/pron/pron_story.py).

## v514 — 2026-09-30

**Ask:**
- A button in Manage that opens the pronunciation page, instead of typing URLs.

**Implementation:**
- Two buttons at the top of Manage → Import: "Review pronunciation list" (opens pronounce.html
  on its Review list tab) and "Fix a word in an article" (opens it on the Article tab with a search
  box). Plain links, same tab; the page has "Back to the timeline" to return.

## v513 — 2026-09-30

**Ask:**
- When I hear a word mispronounced, press a button, point at the word, hear several ways to say it,
  pick the right one (or "none of these" for more), and have the fix inserted.

**Implementation:**
- New "Fix a pronunciation" button under the article's review tools (Review Mode, owner only) opens
  the new standalone page pronounce.html?id=<entry>. Everything else lives on that page: tap the
  word (tap the next word too for a two-word name), hear candidates made by the same Kokoro voice
  model the recorder uses (English, the likely source language, other languages, then stress moved
  to each syllable), "None of these" for more, then type-how-it-sounds (KRAH-koof) as the last
  resort. The chosen sound is saved as a kokoro_ipa rule in
  pronunciation/catholic-timeline-pronunciation.json via the token already stored on the device.

## v512 — 2026-09-30

**Ask:**
- Build pronunciation guides for biblical names into the recording pipeline instead of waiting to
  hear each mistake.

**Implementation:**
- App side only: the "pronunciation re-record" pool (Add Task → Record Audio → only entries recorded
  before the pronunciation fix) now ignores rules whose alias is the word itself. Those are
  Kokoro-only rules (kokoro_ipa) added by the new pronunciation-audit workflow; they change nothing
  for ElevenLabs recordings, so they must not flag old recordings for re-recording.
- The audit itself lives in the repo: scripts/pron/pron_audit.py, .github/workflows/
  pronunciation-audit.yml, pronunciation/names-reference.json.

## v511 — 2026-09-30

**Ask:**
- A dropdown for choosing the narration voice instead of typing the voice into a text field.

**Implementation:**
- New "Voice" dropdown at the top of Voice & pacing settings: ElevenLabs, or one of 11 Kokoro voices
  (American / British, female / male). It only writes into the existing Voice ID field, so queued
  tasks, saving and the payload are unchanged: Kokoro picks store "kokoro:<voice>"; picking ElevenLabs
  restores the ElevenLabs Voice ID last used on this device. On load the dropdown is set from the saved
  Voice ID; an unlisted "kokoro:xyz" shows as a Custom option.
- With a Kokoro voice chosen, the ElevenLabs-only fields (Voice ID, Model ID, Stability, Similarity
  Boost, Style, Speaker Boost) are greyed out, since Kokoro ignores them.

## v510 — 2026-09-30

**Ask:**
- A button in the Task List that clears every task, in all the tabs (All, Queued, Running, Review).

**Implementation:**
- New "Clear all (N)" button in the Task List bar, next to Reset stuck. Asks first, spelling out how
  many tasks are queued / running / waiting for review, then removes every task in one save through
  saveWorkLog's existing deletedIds path (same merge-safe route the single-task swipe delete uses).
  Rolls the local list back if the save fails. Ignores the type filter and the active tab on purpose.
- Deleting a task never undoes work already applied: approved edits, images and audio stay as they are.

## v509 — 2026-09-29

**Ask:**
- The browser voice should also end a Saint's article with "Saint ___, pray for us." like the
  recordings do.

**Implementation:**
- initTts() appends one closing cue (type 'invocation') for Saint entries (t === 's') read in the
  article view; not the About panel. The text comes from ttsSaintName(): St./Sts. become
  Saint/Saints, & becomes and, and a name with no title gets "Saint" in front (names already
  starting with Pope, Blessed, Bl., Ven. or Venerable are left as written).
- The cue has no matching text on the page, so applyCueMarkup() skips it: it is spoken like the rest
  (including the pronunciation rules) but nothing is highlighted while it plays.

## v508 — 2026-09-29

**Ask:**
- Safari ignores the voice chosen in iOS Accessibility, so add a way to choose the browser voice
  inside the app. Put it in Settings, and only when Review Mode is on.

**Implementation:**
- New Settings row "Browser voice" (#ttsVoiceRow, in #ownerGroup right under the Review row) with a
  native select (#ttsVoiceSel, 16px so iOS doesn't zoom). Shown only while Review Mode is on and the
  browser has at least one English voice; hidden otherwise. Lists "Automatic (best available)" plus
  every English voice the browser exposes, alphabetical, with the language code.
- Choice is stored per device in localStorage 'tts-voice' (voiceURI, falling back to name).
  ttsRefreshVoices() uses the saved voice if it is still installed, else the automatic pick.
- Changing the voice speaks a short sample in it (or, mid-playback, restarts the current sentence in
  the new voice). "Automatic" clears the saved choice.
- ttsFillVoiceSelect()/ttsUpdateVoiceRow(); updateReviewUI() calls the latter so the row follows
  Review Mode. The list is rebuilt only when the set of voices changes, so an open dropdown isn't reset.

## v507 — 2026-09-29

**Ask:**
- The browser voice sounds robotic, so it should only be available in Review Mode. Visitors only
  get the play button when an entry has recorded audio.

**Implementation:**
- ttsAvailable() now also requires reviewMode. Nothing else about the v506 browser-voice path
  changed; it simply never engages outside Review Mode.
- New ttsSyncReviewMode(), called from setReviewMode(): turning Review Mode on with a card open
  and no recording wires the browser voice; turning it off while the browser voice is active stops
  it, unwraps the sentence spans and hides the button. Recorded audio is untouched either way.
- ttsOnAvailable() (late-arriving voices) is now the shared wiring routine and checks ttsAvailable().

## v506 — 2026-09-29

**Ask:**
- If the browser has a built-in text-to-speech voice, use it to read entries that have no recorded
  audio. The play button shows only when there is recorded audio or a browser voice; no voice, no
  button. Play highlights the first sentence with the white bar, speaks it, moves the bar to the
  next sentence, and so on. If stopped, tapping a sentence moves the bar there and resumes from it.
- Recorded audio: the play button's border glows slightly. Browser voice: no glow.

**Implementation:**
- New block after stopAudio(): ttsAvailable() (speechSynthesis + at least one English voice; voices
  load late in Chrome, so it re-checks on voiceschanged and at 0.3/1.2/3 s, and wires an
  already-open card when the first voice appears), ttsPickVoice(), ttsSplitSentences() (abbreviation
  and initial aware: St., Fr., Mt., Pius IX., A.D.), ttsChunks() (clause-sized utterances for very
  long sentences), ttsBuildCues(), makeTtsPlayer(), initTts().
- The sentences are handed to the existing cue system (currentCues/applyCueMarkup/setActiveCue), so
  the white bar, follow-scroll and tap-to-seek are unchanged. audioEl is a stand-in object whose
  currentTime is the sentence number, so seekToCue(), startAudioPlayback(), stopAudioPlaybackInPlace(),
  the tap-to-pause and double-tap-to-play gestures work on it as-is. Pause cancels speech and keeps
  the sentence; Play resumes from its start.
- Pronunciation: ttsSpeakable() applies the alias rules from pronunciation/catholic-timeline-
  pronunciation.json (same matching as the recorder) if that file loads.
- entryNarrated() replaces the entry.audio checks in updateAudioBarPresence() and
  checkAudioBarScrollReveal(). openArticle's and renderAboutPanel's audio hooks fall through to
  initTts() when there is no recorded audio; the bottom spacer follows the same rule.
- .audioBottomBar gets a 'recorded' class (set in updateAudioBarPresence) that adds a soft gold glow
  to .audBarPlay.
- Sentence tap while paused: the click that starts playback is no longer immediately undone by the
  article-level tap-to-pause handler (cueTapStartedAt).
- saveCurrentCardPosition() does not store an audio position for browser-voice playback.

## v505 — 2026-09-28

**Ask:**
- Save to GitHub (Publish) sits for a long time and then says it failed: "timed out — another save
  kept landing first (a run may be active)".

**Implementation:**
- Cause: publishToGitHubAttempt sent both its requests through fetchTimeout with the 15-second
  default meant for small workLog.json calls. data.json is over a megabyte, so the PUT uploads about
  3 MB of base64; on Wi-Fi that is quick, on a weak cellular signal (the screenshot shows 5GE, two
  bars) it cannot finish in 15 s. All three attempts aborted, and the failure text blamed another
  save because every timeout was marked retryable.
- The read now waits 30 s (GH_GET_TIMEOUT_MS; GitHub returns only a sha for a file this size). The
  write waits ghPutTimeoutMs(size): assumes a worst-case ~30 KB/s upload, never under 60 s or over
  5 min (about 110 s for 3 MB). The status line says "uploading 2.9 MB (allowing up to N s)" while
  it works.
- A timeout is no longer retried (three more slow attempts just tripled the wait) and now says which
  step timed out, how big the upload was, and to try Wi-Fi. "Another save kept landing first" is
  shown only for a real 409 (result.conflict). saveWorkLog's identical catch is untouched: its
  file is small.
- Not changed, worth knowing: GitHub's contents API returns no file body for files over 1 MB, so the
  merge-with-remote step in publishToGitHubAttempt (remoteEntries) probably never runs for a file
  this size and Publish overwrites with this session's copy. See the reply for the risk.

## v504 — 2026-09-28

**Ask:**
- Add Task showed about 20 entries to reword but Progress showed more. Make the status say how many
  are LEFT, so there's no subtracting done from total every time.

**Implementation:**
- computeProgressStats() now also returns left (not done), ready and held. Every Progress row (and
  Export's Status button) leads with a bold "N left", then the "done / total" fraction it already
  showed.
- The two counts differed because Add Task's picker leaves some entries out on purpose. New per-row
  hold() rules name them: for Long sentences, entries that already have recorded audio (approving a
  reword erases the recording, so the picker skips them unless "Include entries that already have
  recorded audio" is ticked) and entries already queued or in review; for Audio recorded, entries
  that still have a long sentence and entries already queued. A row with held-back entries shows a
  second line: "20 ready to queue · 24 held back: 24 have recorded audio", with a reminder of the
  checkbox on the Long sentences row.
- Add Task's preview line says how many are eligible, and for Reword long sentences how many more
  are held back, e.g. "Will start at the earliest eligible entry — 20 eligible · 24 more held
  back (recorded audio or already queued)".

## v503 — 2026-09-28

**Ask:**
- The "show remaining" lists on Progress are not in order by year. Put them in year order.

**Implementation:**
- computeProgressStats() now returns each row's pending list sorted by year, oldest first, then by
  name. It had been left in raw db.entries order (grouped by category), which is why a list read
  1917, 1263, 67, 67, 379. Every Progress row and Export's Status button use this one function, so
  they all follow. The Add Task "Will queue" list was already year-sorted (or feast-day sorted for
  Saints when Order by is set to feast) and is unchanged.
- Rebuilt on top of the v502 that carries sentence-rules.cjs v3 (straight single quotes handled).
  The two builds shared the number 502 while differing in that one module; v503 removes the ambiguity.

## v502 — 2026-09-28

**Ask:**
- Progress, the Add Task list and the reword task didn't agree on which entries still have a long
  sentence, and about 40 articles wouldn't finish. Build one reliable word counter and use it
  everywhere: Export, the task queues (Add Task), and the status/Progress screens.

**Implementation:**
- New shared module SentenceRules (sentence-rules.cjs v3), embedded here between the
  SENTENCE-RULES:BEGIN/END markers and byte-identical to scripts/lib/sentence-rules.cjs, which
  scripts/services/sentence-reword.mjs now imports. One definition: a word is a space-separated
  token with a letter or digit; a sentence ends at . ! ? … plus closing quote/bracket/tag, then a
  space and a capital/digit/opening quote (a straight ' or " counts as a quote mark both ways), except after abbreviations (St., Dr., c., A.D., initials);
  every <li>/<p>/<blockquote> boundary and blank line ends a sentence; long means MORE than 40.
- Why they disagreed (reproduced against the 2026-09-27 export: old rule = 43 entries flagged, exactly
  Progress's 410/453): (1) paragraphHasLongSentence/longestSentenceWordCount skipped every paragraph
  containing an entry: link, hiding 26 entries that really have a long sentence; (2) the splitter
  needed whitespace straight after . ! ? so a sentence ending in a closing quote ("...brother.")
  merged with the next, and a <ul> list read as one long sentence — 16 false alarms (Gerard
  Majella, First Lateran Council, Edict of Milan, Bessette, Teresa of Calcutta, ...); (3) the service split RAW html, so a
  sentence starting with a tag (<a>, <b>) never split, and its wordCount() counted lone dashes that
  the app's v491 rule ignores. Counting on the same data now gives 53 entries / 195 sentences.
- countSentenceWords, paragraphHasLongSentence, entryHasLongSentence, longestSentenceWordCount and
  tkSplitSentencesForDisplay keep their names and now delegate to SentenceRules, so Progress rows,
  the Proof/Audio 40-word lock, sentenceRewordPool/audioGeneratePool and the review screens are
  unchanged apart from the numbers. The private SENTENCE_ABBREVIATIONS list is gone.
- articleStats().wordCount uses the shared rule (Export word counts and the "complete" split follow).
  Export gets longestSentence and longSentences columns (CSV/XLSX and JSON Filtered) and a stat-box
  line. Progress's Long sentences list shows each entry's longest sentence; the Add Task preview
  shows "N long, longest NN words" for Reword long sentences.
- Expect Progress's Long sentences to move from 410/453 to about 400/453: the 26 hidden entries now
  count, and the 16 false alarms clear.

## v501 — 2026-09-28

**Ask:**
- On a slow connection, opening the app waits on the network every time even when nothing
  changed, because sw.js is network-first for the page. Serve the cached copy instantly instead,
  check for a real change in the background, and only say something if it's actually different —
  and if it is different, have the service worker download it in the background too, so the
  update is already sitting there ready the moment it's applied, not something still to wait for.

**Implementation (sw.js, VERSION bumped to v2):**
- Page/navigation requests: new cacheFirstPage() replaces networkFirst(). Saved copy answers
  immediately every time; a background revalidatePage() fetches fresh afterward, off the
  critical path entirely. First-ever visit (nothing cached yet) still has to wait on the network
  — no way around that one load.
- revalidatePage() compares the fresh fetch against what was just served, byte-for-byte. Identical
  (the common case — most loads change nothing): does nothing further, no cache write, no
  message. Different: writes it to cache, THEN postMessages every open tab {type:
  'ct-update-ready', version}. That ordering is deliberate — v1's network-first was chosen
  specifically so the reload-driven update flow could never race a stale cache; cache-first
  preserves that same guarantee by making sure the fresh copy is already sitting in cache before
  anyone is told about it, so acting on the notification immediately is safe.
- data.json moved from network-first to the existing staleWhileRevalidate() (same treatment as
  images/timing JSON) rather than getting the same notify-on-change machinery as the page. It's
  republished many times a day as entries get approved — that's not a "new version" in the sense
  the update glow means, and tying it to the same notification would make the glow fire
  constantly for routine content, not actual app updates.
- Both changes needed a Response cloned BEFORE either copy's body is read anywhere — cache-first
  page returns the original saved response to the browser while its background revalidation
  reads a .clone() of it, not the same object twice.

**Implementation (index.html):**
- New announceNewVersion(version), pulled out of checkVersion()'s own "found a different version"
  branch so both callers share it rather than duplicating the glow-arming logic.
- New navigator.serviceWorker 'message' listener: on ct-update-ready, routes straight into
  announceNewVersion() — the existing hamburger pulse / Settings row glow / pending-reload pill
  now fires from either checkVersion()'s own throttled menu-open check or the service worker
  noticing on any page load, one notification system with two triggers instead of two systems.
  Registered unconditionally; harmless when Offline Access has never been on, since then there's
  no service worker to ever send the message.

## v500 — 2026-09-28

**Ask:**
- A "Progress" page replacing Logs in Manage: per-category completion stats computed live, not
  from task-completion history (a finished reword task doesn't mean a long sentence can't
  reappear). Word counts and section counts, to spot thin articles. A way to scope by feast-day or
  year range with category filters and get totals for just that population.

**Implementation:**
- Removed Logs entirely: the tab button, the panel-logs markup, and ~250 lines of now-dead JS
  (loadChangelog, the thumb-scrubber, search filtering). Several of those functions had top-level
  .addEventListener calls on DOM elements that no longer exist once the panel is gone — left
  unguarded, those would have thrown at page load and broken the whole app's init, not just the
  Logs tab. Caught and removed rather than just orphaned. The old Logs CSS is still in the file,
  unused but harmless (interleaved with shared Manage styles — flagged for a later cleanup pass
  rather than risking a bad extraction under time pressure).
- New computeProgressStats(entries) + PROGRESS_ROWS: one shared definition of "done" for each of
  six areas (long sentences, proofread, audio recorded, pronunciation re-record, images, closing
  prayer), reusing the exact eligibility checks the batch pools already use
  (entryHasLongSentence, e.qc.proofread, e.audio/e.audioPron/entryPronHits, e.img,
  e.audioInvocation) — these numbers can't drift from what Add Task would actually queue for that
  service, and "done" is always read live off current entry data, never off whether a task once
  completed.
- Progress tab (Manage → Progress): one row per area — done/total, a percentage bar, a "show
  remaining" list of names/years, and (when something's pending) a "Batch add…" button
  (tkOpenAddForCategory) that closes Manage, opens Task Automation, and pre-selects that exact
  service (and, for the Saints-only closing-prayer row, the Saints category) in the Add Task form.
- Export tab: discovered — didn't know until reading the code — that mExStatBox already shows a
  live word-count completeness split, and mXlsxExport already produces a real .xlsx via SheetJS
  (not CSV-only, which is what I'd told Tom earlier). Word/section/char counts were already in
  every export unconditionally (articleStats, built for TTS cost estimating). Rather than
  duplicate Export's existing category/region/year-range/feast-range/search filters with a second
  picker on Progress, added a Status button next to mExStatBox that runs computeProgressStats
  against mExportFilteredEntries() — the exact set the CSV/.xlsx would export — read-only (no
  batch-add: "batch add for this filtered slice" isn't an action the app supports).
- renderProgressStatsInto(el, stats, idPrefix, allowJump) is the one render function behind both
  surfaces; idPrefix keeps element ids from colliding if both were ever open at once, allowJump
  is what makes Progress's rows actionable and Export's read-only.

## v499 — 2026-09-27

**Ask:**
- On v498, Override still doesn't stick (comes back up later), and Edit's Save doesn't either —
  editing the text or leaving it as-is, Save should mark the debate resolved and it isn't.

**Implementation:**
- Diagnosis: both saveWorkLog() (workLog.json) and publishToGitHub() (data.json) do a single
  GET-sha / merge / PUT with no retry. Both files are also written by the orchestrator while a run
  is active (workLog.json on every task update, data.json every 10 entities during
  sentence-reword) — so a PUT whose sha went stale between the GET and the PUT (a 409) was treated
  as a final failure. The local mutation (debate marked resolved, task status flipped) had already
  happened before either save ran, so it was never rolled back — just stranded, unpersisted, ready
  to reappear as if nothing had happened the next time that task got looked at. Edit was hit
  twice over: its Save calls publishToGitHub() before saveWorkLog(), so either one losing the race
  was enough to stop it.
- Split each into a single-attempt helper (saveWorkLogAttempt / publishToGitHubAttempt, returning
  {ok, retryable, error}) plus a thin retry loop (saveWorkLog / publishToGitHub, unchanged external
  contracts — same {ok,error} / boolean-plus-#ghStatus shape every existing caller already
  expects). A 409, a non-404 read failure, or a timeout retries the WHOLE read-merge-write cycle
  (not just the PUT — the merge itself depends on the freshly-read remote content) up to 3 times
  with a short backoff. A bad/rejected token (401/403) or any other error still fails immediately
  — retrying won't fix those, and a stuck bad-token failure should surface right away, not after
  three silent attempts.
- If it still fails after 3 tries, the message now says so plainly ("another save kept landing
  first (a run may be active); try again in a moment") rather than a bare "commit failed 409" —
  and, via v498's #tkArbNote mirroring, it's actually visible in Arbitrate Review this time.

## v498 — 2026-09-27

**Ask:**
- St. Mary Magdalene's Arbitrate Review still shows "every debate on this entity has been
  resolved" and stays stuck there after v497 — it never actually goes away.

**Implementation:**
- Diagnosis: that screen means every debate on the task is already resolved (whether from a real
  Approve/Override/Edit, or v497's already-applied sweep) but the task's own status/workLog save
  never landed on GitHub — so it keeps surfacing in review even though there's nothing left to
  decide. Previously that branch just cleared the lock bar (`lock.innerHTML = ''`) with no button
  and no feedback: even the wlSetLog() messages from a background flush failure (e.g.
  tkFlushDeferredPublish, called from tkGoList()/closeTaskPanel() on the way out) were invisible
  here, same root cause as v496 but on a call path v496 didn't touch.
- wlSetLog() itself now mirrors to #tkArbNote whenever that element is on screen, not just the
  direct calls inside tkResolveArbitrateDebate/tkSaveArbitrateEdit — covers every caller,
  including the background flush, instead of relying on each one to remember.
- The "every debate resolved" branch is no longer a dead end: it now renders a note line plus a
  "Save & Continue" button (new tkFinalizeArbitrateTask()), which re-sets status:'done', flushes
  both halves (content publish, workLog save) through the same tkFlushDeferredPublish() every
  other exit point already uses, and — now that failures are actually visible — either advances to
  the next task needing a look or reports why it couldn't and leaves the button re-enabled to
  retry.

## v497 — 2026-09-27

**Ask:**
- Rather than just erroring on "couldn't find this exact wording," check whether the proposed
  fix's text is already there and mark it resolved automatically.

**Implementation:**
- New tkDebateAlreadyApplied(entry, debate): true only when the before-text is NOT found (a real
  pending debate whose before-text is still present is never touched) AND the after-text IS found
  verbatim (same flexible-whitespace/quote-normalized matching tkApplyDebateText already uses).
  This is exactly what a v496-class duplicate looks like once its twin gets approved first: both
  proposed the same change against the same original wording, so one lands and the other's before
  is gone while its after matches exactly.
- New tkAutoResolveApplied(t): sweeps a task's open debates, marks any already-applied one
  resolved (resolution: 'already-applied', kept distinct from approved/overridden/edited so it's
  never confused with a decision Tom actually made), flips the task to 'done' if that empties it
  out, and queues the id on the existing deferred-worklog flush — no content changed, so no
  publishToGitHub() call, just the same workLog save every other resolve action already defers.
  Called at the top of both places that decide what's open for the on-screen task
  (tkRenderArbitrateReview, and the footer's isArbitrateReview branch), so a duplicate is swept
  before Tom ever sees it, not after he taps something.
- New tkArbTaskNeedsReview(t), replacing all 11 identical inline copies of the "is this task
  live" check across the look-ahead and step-forward scans in tkResolveImageFinal, tkResolveAudio,
  tkResolveArbitrateDebate, tkSaveArbitrateEdit, and tkResolveFactResearch. For non-'arbitrate'
  tasks it's the same check as before; for 'arbitrate' it also runs the sweep and only counts as
  "needs review" if something real is still open — so a task fully absorbed by duplicates being
  swept is skipped over while stepping through the queue, the same as one that was never shown.
- Directly opening an already-fully-swept task from the Task List still shows the existing "every
  debate on this entity has been resolved" message rather than silently redirecting elsewhere —
  Tom tapped that specific task on purpose, so landing on an honest "nothing left to do here" felt
  better than jumping him to something he didn't ask for.

## v496 — 2026-09-27

**Ask:**
- Arbitrate Review: "couldn't find this exact wording" keeps recurring on the same entities, and
  when that happens Approve/Override/Edit all appear to do nothing — no error, no movement.

**Implementation:**
- Root cause #1 (the recurring duplicates): tkQueueQuickTask() — what the Review Mode "Submit to
  Proofread" button calls — had no guard against queuing a second 'arbitrate' task for an entity
  that already had one pending. Its only protection was the button's own disabled state, computed
  from wlData at render time; if wlData was stale or hadn't loaded yet (routine when opening an
  article without having opened Task Automation first), the button looked enabled and a duplicate
  task got queued. Two independent tasks proposing fixes against the same article text is exactly
  what produces the "couldn't find this exact wording" loop: approving one changes the text out
  from under the other's verbatim match, and that second one can then never be Approved. Added a
  tkHasPendingTask() check inside tkQueueQuickTask() itself, so every caller is covered (Flag Issue
  already checked at its own call sites; this backstops the one that didn't).
- Root cause #2 (Approve/Override/Edit "doing nothing"): wlSetLog()'s only target, #tkCount, lives
  inside #tkViewList and is invisible while tkView === 'review' (renderTaskPanel only marks
  #tkViewList 'active' in List view). Every message tkResolveArbitrateDebate/tkSaveArbitrateEdit
  produced — "couldn't find the original text," "could not publish," "task list didn't sync,"
  even the plain success line — was landing on a hidden node the whole time Arbitrate Review was
  open. The function was correctly reporting why and stopping short of advancing rather than
  silently dropping an unsaved decision; there was just no visible sign of it, so a real failure
  (a GitHub write conflict, a stale/missing token, a timeout) looked identical to a dead button.
  New tkArbNoteSet(): writes to both #tkCount and a new #tkArbNote line added to both Arbitrate
  Review footers (the normal Approve/Override/Edit bar and the Edit textarea's Save/Cancel bar).
  Every wlSetLog() call in tkResolveArbitrateDebate and tkSaveArbitrateEdit now goes through it.

## v495 — 2026-09-27

**Ask:**
- A way to find recordings that may have mispronounced Roman numerals (recorded before the
  pronunciation fix).

**Implementation:**
- audio-generate.mjs stamps entry.audioPron = true on every new recording (rules applied).
- Add Task → Record audio: new checkbox "Only re-record entries recorded before the
  pronunciation fix that contain Roman numerals". Pool: has audio, no audioPron, and
  entryPronHits() finds a rule match in the name (saints), headings or text — using the same
  rules file and matching as the audio service (tkLoadPronRules). "Will queue" rows show the
  numerals found, e.g. "St. John Paul II (2005) — II".

## v494 — 2026-09-27

**Ask:**
- ElevenLabs showed 13.3K credits of recording today that Tom never intended.

**Implementation:**
- Cause: the Proofread (Arbitrate) review's "Record audio" checkbox was ticked by default; each
  approval clears the entry's now-stale audio and queued a re-recording through
  tkQueueQuickTask(), which v490 made run immediately for every caller. Approving changes
  therefore re-recorded saints on the spot until the credits ran out.
- tkQueueQuickTask() gains opts.runNow; only the Review Mode Proof/Audio/Image buttons pass it.
  Proofread approvals and Flag Issue re-queues only queue (note says to tap Run).
- tkArbAudioChk now unticked by default.

## v493 — 2026-09-27

**Ask:**
- Before recording new audio, a way to find every Saint article that's already recorded and add
  the closing prayer ("…, pray for us.") to the end of its audio.

**Implementation:**
- New task kind 'audio-invocation' ("Add closing prayer to recorded saints") in TK_SERVICES and
  TK_BATCH_TYPES. Pool: t === 's', has audio, no entry.audioInvocation, nothing pending. Same
  Category/Start/Quantity picker; needs a Voice ID; carries the Voice & pacing payload.
- Server (scripts/services/audio-invocation.mjs, registered in orchestrator.mjs): records only the
  prayer line, joins existing audio + 1.2s pause + prayer into the next version file, copies the
  timing file (cues unchanged, new duration), sets entry.audioInvocation. audio-generate.mjs now
  also sets audioInvocation on new Saint recordings and exports its helpers for the new service.

## v492 — 2026-09-27

**Ask:**
- After a run finished, the Task panel froze: screen dimmed, nothing tappable, not even the X.

**Implementation:**
- Diagnosis from the screenshot: a native confirm() dialog drawn without its text (two blank pill
  buttons at the top, page dimmed). Most likely source: the Task panel's "Reset stuck" button,
  shown while tasks still sat under Running right after the run. Native dialogs in the iOS
  home-screen app are unreliable.
- New appConfirm(message, {okLabel, danger, onOk}) → Promise<boolean>: an in-app, topmost
  (z-index 12000) light dialog; tapping outside = Cancel. All seven confirm() calls replaced
  (Reset stuck, save links, two deletes, remove cross-links, restore backup, reset to seed).
  removeAutoLinkEntries() made async. Restore opens its file picker from inside the OK tap
  (onOk), as iOS requires.

## v491 — 2026-09-26

**Ask:**
- Audio stays locked ("43 Words") on an article already run through sentence-reword ~3 times.

**Implementation:**
- The app's long-sentence count (used for the Audio lock and the "NN Words" readout) counted
  every space-separated token, including spaced em dashes, so it could exceed the reword
  service's real-word count and block Audio on sentences the service rightly left alone. New
  countSentenceWords(): tokens with at least one letter/digit only. Used by
  paragraphHasLongSentence() and longestSentenceWordCount().

## v490 — 2026-09-26

**Ask:**
- The Review Mode buttons (Proof, Audio, Image, Flag) should start the work immediately, not just
  queue it; and a clear plan for when a run is already going.

**Implementation:**
- tkQueueQuickTask(): new tasks carry runNow:true; after the save succeeds, tkStartRunNow().
- tkStartRunNow(): checks GitHub for an orchestrator run in progress/queued. None → starts one
  (task_type = this task's type, max_tasks = queued runNow tasks of that type) and follows it.
  One running → starts nothing; the running job picks the task up (orchestrator RUN NOW). The
  note under the buttons tracks the task from workLog.json: Starting → Running now → Done /
  ready to review, or the error; a failed start says so and points to Run in the Task List.
- orchestrator.mjs (server): runNow tasks sorted to the front of the queue; the batch loop body is
  now runOne(); after its batch, the run re-reads the remote workLog and processes runNow tasks
  queued meanwhile (any type, up to RUN_NOW_MAX_EXTRA = 10), before finishing.

## v489 — 2026-09-26

**Ask:**
- A little more space after the At a Glance facts.
- Replace the Review Mode controls at the bottom of the article with four gold buttons —
  Proof, Audio, Image, Flag — with the word count and proofread status under Proof (mockup).

**Implementation:**
- #artFactBox bottom margin 22 → 40px.
- New .reviewTools block (id reviewStatusSection, so the Review Mode year-tap still scrolls here)
  replaces the Generate Images / Record Audio bar and the Article Status box: a 4-column grid of
  .rtBtn gold buttons with line icons, reusing the existing ids/wiring (tkSubmitProofreadBtn,
  tkQuickAudioBtn, tkQuickImageBtn, tkFlagIssueBtn) and gates; under Proof, the longest-sentence
  word count and Not Proofed / Proofed / Has Findings / Queued. One shared note line.
  Placed right after Sources & Further Reading, above "Report an issue".

## v488 — 2026-09-26

**Ask:**
- "Audio unavailable" flashed while the play button stayed visible. Stop the flash; when the
  audio link is broken, hide the play button and, in Review Mode only, show a note at the bottom.

**Implementation:**
- initAudio(): the audio element's 'error' handler no longer shows the toast. It sets audioBroken
  (reset on every new initAudio), pauses, fills every .audioBrokenNote with the failing file's
  name, and re-runs updateAudioBarPresence(), which now hides the bar while audioBroken.
- .audioBrokenNote placeholder emitted above "Report an issue" for entries with audio (article and
  About panel); displayed only under body.review-on and only after a failure.

## v487 — 2026-09-26

**Ask:**
- Line snap (after a manual scroll) should also align section headings and each At a Glance
  fact label — to the nearest one — in portrait and landscape.

**Implementation:**
- Root cause found for "line snap only works in landscape": safeTop used the header's
  offsetHeight, but the header has a negative top margin, so in portrait the probe landed 1px
  INSIDE the header, hit no text, and did nothing. Now the header's visible bottom.
- Corrections under 4px are applied directly (animateFollowScroll skips them, which left lines up
  to ~4px off).
- snapToLineBoundary(): probe moved from the card's center to 12px inside the text column's left
  edge (landscape's center could land on the photo/facts column). When the probe isn't on a story
  paragraph, it snaps the nearest top of a section heading (.arth, all of them) or an At a Glance
  row (#artFactBox .factrow) to the header line — the row/heading under the line, or the next
  one if the line is in its lower half; in gaps, the nearest such top within 60px. Story lines
  keep the existing per-line rounding.

## v486 — 2026-09-26

**Ask:**
- Remove the magnetic scroll stops added in v485; scrolling back to how it was.

**Implementation:**
- Removed magnetStops/magnetScrollTo/magnetAfterRelease and related constants, the touchend
  hook, and the mid-flight check at the top of snapToLineBoundary(). Scrolling is exactly as
  in v484. v485's thinner close/share icons and white At a Glance labels are kept.

## v485 — 2026-09-26

**Ask:**
- Pushing the photo up should coast until the photo docks and lock magnetically at "At a Glance";
  a harder push locks at the start of the story.
- Thinner close and share symbols.
- White labels in At a Glance.

**Implementation:**
- Magnetic stops (portrait, entries with a photo): stops at 0, p1 = max(photo dock scroll
  FLY_DELAY+dist, At a Glance heading under the header), p2 = first story heading. On release
  (existing touchend samples), picks a stop (p2 only for a release ≥ 4.5 px/ms, a real shove;
  ordinary flicks of 1–4 px/ms lock at p1), halts native momentum (overflow hidden for one frame)
  and glides with an ease-out-cubic (380–950ms). Pull-backs mirror it. Stops put the heading
  6px under the header's visible bottom; p1 uses the At a Glance position unless the photo would
  visibly still be in flight there (dock point wins only if >10% of the flight remains). Rests inside the photo's
  flight after native momentum are caught in snapToLineBoundary() and glide to the nearest stop.
  Line snap is suppressed during and just after a glide. A new touch cancels a glide.
- #artClose: text × → SVG, stroke 1.5. Share icon stroke 2.1 → 1.5.
- .factlabel color #BFC9EA → #fff.

## v484 — 2026-09-25

**Ask:**
- Add an "At a Glance" section heading above Quick Facts, matching the other sections, and show
  the box-less Quick Facts to everyone, not just in Review Mode.

**Implementation:**
- fillArticleBody emits <div class="arth artFactHead" id="artFactHead">At a Glance</div> before
  #artFactBox. The box-less style is now unscoped (#artFactBox), padding 0, margin 0 0 22px.
  Heading hidden alongside the box in landscape's no-photo facts-column layout.

## v483 — 2026-09-25

**Ask:**
- Put the Quick Facts text alignment back as it was.

**Implementation:**
- Removed v482's .factlabel/.factval text-align rules; values left-aligned again. The Review Mode
  box removal (no background, border or side padding) stays.

## v482 — 2026-09-25

**Ask:**
- Review Mode: Quick Facts without background and border; labels left-aligned, values
  right-aligned.

**Implementation:**
- body.review-on #artFactBox: no background/border/radius/side padding; .factlabel left,
  .factval right. Row separators kept. Landscape side-column facts panel unaffected.

## v481 — 2026-09-25

**Ask:**
- "Go static" for per-saint share previews.
- Drop the frosted Settings menu; back to the Manage slide-out's off-white.
- Peek teaser text closer to the name, like the full article; remove the grab handle.

**Implementation:**
- NEW scripts/build-share-pages.mjs + .github/workflows/share-pages.yml: writes s/<id>.html for
  every public entry (Open Graph name/description/absolute picture URL, heroLogo fallback,
  instant redirect to /#<id>), removes pages for deleted entries, only rewrites changed files.
  Runs on pushes that change data.json, daily, and on demand. shareEntry() shares
  https://catholictimeline.org/s/<id> (title + url only). functions/s/[id].js should be deleted:
  if it ever did run, a function would take priority over the static pages at the same address.
- .hamMenu: frosted @supports block removed; solid #F5F4EE (the Manage panel's --m-bg).
- .artPeekH margin-top 16px → 0.
- #artHandle hidden (dragging the header/picture still works).

## v480 — 2026-09-24

**Ask:**
- The /s/ share page showed a blank white page on the live site; Tom recalls the original share
  button (before it was switched off) already produced the combined card.

**Implementation:**
- shareEntry() restored to its pre-v478 behavior exactly: { title: name, text: name, url:
  origin + path + '#' + id }. shareUrlFor() and functions/s/[id].js left in place, unused, pending
  the comparison. The button placement (left of the X) and the other v478/v479 changes stay.

## v479 — 2026-09-24

**Ask:**
- Sharing sent the picture and the link as separate messages (and the link twice); should be one
  combined card with the picture, as it used to be.

**Implementation:**
- NEW FILE functions/s/[id].js (Cloudflare Pages Function): answers /s/<entry-id> with a small
  page carrying that entry's Open Graph tags (name, short description, absolute picture URL,
  site logo fallback) and an immediate redirect to /#<entry-id>. Reads the site's own data.json.
- shareEntry(): shares only https://catholictimeline.org/s/<id> (title + url; no text, no file).
  prepareShareImage() removed. The duplicate link came from the url being in both text and url.
- index.html <head>: site-wide og:/twitter tags for the plain home link.

## v478 — 2026-09-24

**Ask:**
- Offline Access public (not behind Owner Tools).
- Share button to the left of the article's X; share the saint's picture with a link to that page.

**Implementation:**
- updateManageVisibility(): #offlineRow and #offlineNote always shown.
- #artShareBtn moved into the sticky .artTopBar next to the X, un-hidden, restyled gold with the
  X's shadow; setArtXShift() keeps it 54px left of the X as the X slides for the corner photo;
  landscape !important rules mirror the X's.
- shareEntry(): shares the picture as a file plus the entry link (#id) when possible, else the
  link alone, else clipboard. The picture is fetched ahead in openArticle via prepareShareImage(),
  because iOS Safari rejects share() calls that happen after an async wait. Entries without a
  picture use Images/heroLogo.jpg.

## v477 — 2026-09-24

**Ask (portrait):**
- With a photo, the (intentionally hidden) taper leaves a large gap between the name and the
  photo; make that gap about the same as the side padding.
- The play button shouldn't appear until Quick Facts nears the top; it was covering the photo.

**Implementation:**
- #artHeroImg margin-top pulled up so name→photo = 20px (the .artwrap side padding), offsetting
  the taper margin/height, header bottom padding and --taperShift (now also set on the hero
  element, so the photo doesn't move when the header grows to align the taper). z-index 16 keeps
  the inline photo above the header backdrop during the rise.
- Play-button reveal: Quick Facts top ≤ 40% of the viewport height (was ≤ viewport − 130px).
- Found while testing: during the card's rise the photo was invisible and popped in at the end.
  measureFly() could run mid-rise (photo load event), measuring the card at its off-screen
  position, parking the floating copy there and hiding the inline photo. New .rising class (set
  when a full card starts rising, cleared in settle()); measureFly() returns early while .rising
  or .preopen.

## v476 — 2026-09-24

**Ask:**
- The article card still closes too fast; make it more graceful.

**Implementation:**
- #article (and #artCornerMask) close transition: .52s cubic-bezier(.32,.72,.28,1) →
  .72s cubic-bezier(.42,0,.22,1) — soft start, even glide, eased finish. Opening, peek/expand,
  and the deliberate flick-away exit are unchanged.

## v475 — 2026-09-24

**Ask:**
- Frosted Settings menu should be more transparent and more blurred.

**Implementation:**
- .hamMenu glass: background rgba(255,255,255,.78) → .56; backdrop blur 24px → 34px;
  saturate 1.5 → 1.8. Solid-white fallback unchanged.

## v474 — 2026-09-24

**Ask:**
- Closing the article card should animate gracefully, like the side menus. Opening should also be
  graceful, ending gently.
- When returning to a remembered reading spot, position the article at that exact spot first,
  then gently raise the card.

**Implementation:**
- Separate open and close curves on #article (and the #artCornerMask twin): close .52s
  cubic-bezier(.32,.72,.28,1) (the side menus' curve); open .64s cubic-bezier(.22,1,.36,1), set on
  the .open state so it applies to the rise only.
- New .preopen hold: openArticle() adds it when rising from closed, renders the story and applies
  the saved scroll, forces a reflow, then removes it two frames later so the rise starts clean,
  with content already in place. Previously the heavy render shared the slide's first frame.
- Remembered positions are no longer animated (jumpAndRevealSection no longer used for them):
  the exact saved position, applied before the rise.
- restoreArticleScroll skips measureFly/updateFly while .preopen (card still off-screen);
  settle() measures after the rise. Safety timeout 700 → 1000ms.
- Flick exit: its fast transition was declared as .overlay.flick, out-ranked by the #article
  rules, so it never applied. Now #article.overlay.flick.

## v473 — 2026-09-24

**Ask:**
- Story text up a little more (portrait).
- Show the taper line under the name when the card is peeking up.

**Implementation:**
- Portrait .artSticky padding-bottom: 0.8 → 0.5 story lines.
- #article.peek .ahTaper{opacity:1 !important} — overrides the inline opacity the photo morph
  sets (0 at the top of an article with a photo) only while .peek is on.

## v472 — 2026-09-24

**Ask (portrait):**
- Too much space between the taper line and the text. The bottom of the corner picture and the
  line under the name should be even: move the picture up a bit, move the line (and the date and
  name) down a bit, and move the article text up a bit.

**Implementation:**
- FLY_OVERHANG 24 → 34 (docked picture sits 10px higher).
- .ahHead padding-top 6px (date/name slightly lower).
- measureFly() now aligns the taper's bottom with the docked badge's bottom via --taperShift on
  .artSticky (badge size varies with each photo's shape, so it's measured per photo). Re-measures
  once when the shift changes, since the header height moves the hero. Never negative, capped 60px.
- Space under the taper: 1.4 → 0.8 story lines.

## v471 — 2026-09-24

**Ask:**
- Landscape: play button in the bottom-right corner of the article text area.
- Portrait: the card's rounded top corners showed sharp points where each curve begins.

**Implementation:**
- syncAudioBarCenter(): in landscape, positions the bar so its right edge meets the text
  column's right edge; portrait still centers it.
- The "points" were the timeline's gold era band showing through the two corner gaps outside
  the card's 34px rounding. New #artCornerMask, a twin of the card's box one layer beneath it
  (same size, slide, peek position and timing, tracked with body:has(), no JS), paints a 38px
  navy strip at its top so only the corner gaps show it. Touch devices in portrait only.

## v470 — 2026-09-23

**Ask:**
- More space after the article text; "From the Sources" should read "Memorable Quote"; more space
  between that and the next element.

**Implementation:**
- Heading text "From the Sources" → "Memorable Quote" (display only; data field is still
  art.quotes).
- New .arthAfter class on the Memorable Quote and Sources & Further Reading headings (the latter
  in both the article and the Learn More panel): margin-top 58px × --txt vs. 26px for ordinary
  section headings. Whichever block comes first after the story gets the gap, so entries without
  a quote still get it before Sources.

## v469 — 2026-09-23

**Ask:**
- Offline Access has never worked. (sw.js turned out not to exist in the repo at all.)

**Implementation:**
- NEW FILE sw.js (repo root). index.html has registered it since v415 with errors swallowed, so
  the switch silently did nothing. Strategies: network-first for the page and data.json (keys
  ignore query strings; update flow unaffected), stale-while-revalidate for images, timing
  .json and Google Fonts, cache-first for audio with real byte-range support (206 sliced from the
  saved whole file) since iOS Safari only ever requests audio in ranges. Uncached audio streams
  from the network while the whole file is saved in the background. Redirected responses are
  rebuilt before storing/returning (iOS rejects redirected SW responses for page loads).
  skipWaiting + clients.claim so the first run is controlled.
- warmMediaCache(): now waits for the service worker to actually control the page before bulk
  downloading, and doesn't record a run if control never arrives (previously could "complete"
  uncontrolled, saving nothing, and block retries for 24h). Timestamp key renamed
  media-warm-last → media-warm-last-v2 so old timestamps from runs that saved nothing don't
  block the first real download.

## v468 — 2026-09-23

**Ask:**
- Sticky section headings do more harm than good — remove.
- Portrait: 1.4 lines more space between the line under the name and the article text.
- Back navigation: instead of a "← Back" pill on its own line, a small, thick gold arrow on the
  same line, followed by the year.

**Implementation:**
- Removed the .audio-playing sticky .arth rules and markStuckSectionHeading() (v461/v467).
- Portrait .artSticky padding-bottom = 10px + 1.4 × the story's line height (19.5px × --txt ×
  1.68), so the gap holds while scrolling and scales with Font Size. Header-height consumers all
  read offsetHeight and follow automatically.
- .artBackBtn is now an SVG arrow (stroke 3.4, 22px) inside a new .ahYearRow wrapper before
  .ahYear. Same id and click handling.

## v467 — 2026-09-23

**Ask:**
- No visible shadow on the play button (a dark ring + gold line instead).
- White active-sentence line still rises above the divider under the name.
- Section headings turn dark when Play is pressed.
- Portrait text should run full width, no blank strip (tested: v466 already does — see reply;
  the phone appears to be showing a cached older version).

**Implementation:**
- Play button: the ring was .audioBottomBar's own pill (dark fill, faint gold border, shadow,
  6px padding) wrapped around the lone button once prev/next were hidden. Wrapper now draws
  nothing; button gets a two-layer soft drop shadow.
- White bar: v465's clamp used the wrong coordinate frame (compared content-space top with the
  header's height, ignoring scrollTop, since the header is sticky) — it never engaged once
  scrolled. Now clamps to scrollTop + header height, hides if the sentence is entirely under the
  header, and re-runs on every scroll.
- Headings: removed v461's flat navy band on every heading. Only the heading currently pinned
  (.arthStuck via markStuckSectionHeading on scroll) gets a backdrop, and it's the card's own
  gradient sliced at that height, same technique as the header's backdrop.
- syncStickyBackdrops() had the same unscoped querySelector('.artwrap') bug fixed elsewhere in
  v461 — --ahH could land on the wrong element. Scoped to #article.

## v466 — 2026-09-23

**Ask:**
- Large blank strip running down the right side of the whole article, below the picture (screen-
  shotted with the empty area circled).

**Implementation:**
- Root cause: v463's per-image padding-right reservation (following v461's flat-190px attempt)
  still reserved that space for the article's FULL HEIGHT, not just where the ~300px-tall picture
  actually sits — everything below it was empty column for no reason. Removed the reservation
  and the --flyBadgeW plumbing that fed it entirely. Restores the original behavior: the corner
  badge can occasionally sit over text as you scroll past it, rather than guaranteeing zero
  overlap at the cost of a permanent, mostly-empty column. A real fix, if still wanted, needs a
  fundamentally different approach — not a third reservation width.

## v465 — 2026-09-23

**Ask:**
- The white active-sentence bar was extending above the divider under the article name.
- The play-button "shadow" read as a hard black ring plus the gold border, not a real shadow.
- ("Column width" and "glass isn't frosted" reported too — see reply, not both are code changes.)

**Implementation:**
- updateAudioActiveBar(): #audioActiveBar is #article's first child (a sibling of .artSticky, not
  nested under it), so a content-space top near 0 renders visually above the header. Root cause
  traced to the one case that can produce a too-small top: the active cue is a section HEADING
  that's also sticky right now (.audio-playing's own .arth rule, v461) — a stuck element's
  getBoundingClientRect() reports its pinned viewport position, which this function's
  content-space math wasn't written to expect. Rather than chase that coordinate edge case
  directly, clamped the bar's top to never go above .artSticky's own measured height — an
  always-correct guarantee regardless of why a raw number came in low. Verified in headless
  Chromium with a forced edge case: an artificially "stuck near top" cue rect now correctly
  produces a bar top equal to the header height, not above it.
- .audBarPlay's shadow (0 6px 16px, 55% black) softened to 0 3px 8px at 35% — the old values
  were reading as a second hard ring stacked against .audioBottomBar's own existing shadow rather
  than one soft one.

## v464 — 2026-09-23

**Ask:**
- Frosted-glass look for the Settings sheet, like Apple's own translucent materials.

**Implementation:**
- .hamMenu background changed to rgba(255,255,255,.78) + backdrop-filter blur(24px) saturate(1.5)
  — the same real technique (translucency + blur), not a fake approximation, matching what the
  bottom audio bar already does elsewhere in the app. Wrapped in an @supports check with the
  existing solid #fff kept as the fallback for browsers without backdrop-filter.
  .pRow (each settings row) already has background:none, so it inherits the frosted sheet
  automatically — no per-row changes needed.

## v463 — 2026-09-23

**Ask:**
- Text still goes under the picture in portrait.
- Play bar: just the circle, no prev/next.
- Scroll-snap was landing on whole SENTENCES, not lines — that's not what was meant.
- Decent shadow under the play/pause button; button slightly smaller.
- The tapered line under the name (portrait) should also show in landscape.

**Implementation:**
- Text-under-picture, take two: v461's flat 190px (the badge's absolute MAX size) was reverted in
  v462 as too disruptive. v463 reserves the ACTUAL per-image badge width instead of a worst-case
  guess — measureFly() already computes flyGeo.flyW for this image's real aspect ratio; now
  published as --flyBadgeW and read by the reservation rule. Most saint portraits are taller than
  wide, which keeps this well under the old flat guess in practice (measured ~134px against a
  typical portrait-aspect test image, vs. v461's flat 190px). Still a permanent reservation for
  the reason v461 already documented (the badge is fixed for the whole scroll, not just the top)
  — just sized to what this image actually needs.
- .audBarSide (prev/next) hidden via CSS, not removed — the buttons, handlers, and
  audJumpSection() are untouched, so restoring them later is one line.
- Scroll-snap rebuilt on a different, simpler basis: reads whatever element is rendered at the
  safe-top pixel via elementFromPoint(), takes its own computed line-height, and rounds the
  scroll position to the nearest multiple of that — a small nudge to the nearest LINE, not a jump
  to the nearest sentence start. Doesn't need [data-cue-idx] spans or audio timing at all anymore,
  so it now works on any article, not just ones with synced audio.
- .audBarPlay: 64px → 56px, added box-shadow (0 6px 16px, 55% black).
- .ahTaper's opacity is entirely driven by the portrait fly-badge's scroll progress, which never
  runs in landscape (v458 disabled that whole mechanism there) — that's why it silently never
  appeared. Forced on unconditionally in landscape, where it's just decoration with no morph to
  sync to.
- Verified in headless Chromium: reservation now reads ~134px (not 190px) for a typical
  portrait-aspect test image; play button 56px with a visible shadow; prev/next hidden; landscape
  taper opacity reads 1; a synthetic 60-sentence paragraph confirmed the line-snap lands within
  half a pixel of the exact line boundary at the sticky header's edge.

## v462 — 2026-09-23

**Ask:**
- v461's portrait fix broke readability ("something went wrong") — text wrapped into very short,
  cramped lines throughout the whole article.

**Implementation:**
- Reverted #article.hasPortrait .artwrap's 190px padding-right entirely. Root cause: the badge is
  position:fixed for the WHOLE scroll (not just near the top), so guaranteeing zero overlap needs
  a permanent reservation — and 190px on a ~390px phone is nearly half the screen, which cramped
  every line of the article, not just the ones actually near the badge. Restores pre-v461
  behavior: the corner badge can sit over text again.
- Left everything else from v461 in place (sticky section heading, scroll-snap-to-sentence, the
  play button restyle, its text-column centering) — none of those were implicated and all tested
  fine independently.
- A real fix for "text never under the picture" needs the reservation to apply only near the
  badge's actual screen position (roughly the first screenful), not the article's full height —
  a proper scroll-aware pass, not a bigger guessed number, if still wanted.

## v461 — 2026-09-23

**Ask:**
- Section heading sticky while the story is playing.
- Portrait: text shouldn't scroll under the corner photo badge.
- Manual scroll release should always settle on a full sentence, not cut one in half.
- Different play button: solid navy circle, thicker gold border, bigger gold triangle, nothing
  else. Applies portrait and landscape both. Button always centers on the article text, at the
  bottom.

**Implementation:**
- .arth (section heading) gets position:sticky, top:var(--ahH) (the header's own height, already
  kept live by syncStickyBackdrops() for an unrelated reason) ONLY while .audio-playing is on
  #article — toggled in startAudioPlayback/stopAudioPlaybackInPlace/the 'ended' handler. Flat
  navy backdrop rather than a gradient-matched one, for simplicity.
- Portrait: new #article.hasPortrait .artwrap{padding-right:190px} (FLY_MAX + FLY_INSET + a
  gap), scoped to @media(orientation:portrait) so it can't collide with landscape's own
  --landImgW reservation. #flyPortrait is fixed for the whole scroll, not just near the top, so
  only a permanent reservation actually guarantees text never runs under it.
- Scroll-snap reuses the [data-cue-idx] sentence spans wireSentenceCues()/applyCueMarkup() already
  wrap every sentence in — no new markup. On scroll, a 160ms settle timer finds whichever
  sentence currently straddles the safe-top line (below the sticky header, and the sticky section
  heading too when one's showing) and glides it flush via the same animateFollowScroll() the
  audio-follow system already uses. Works independently of playback.
- .audBarPlay: solid navy fill (was translucent gold), border 1px→2.5px, ICON_PLAY/ICON_PAUSE
  25px→30px. New syncAudioBarCenter() measures #article's own .artwrap content-box center
  (border box minus current padding) and sets the bar's left directly — orientation-agnostic,
  automatically correct whether the narrowing is landscape's photo or portrait's new badge
  reservation. Synced at the same points as syncLandImgWidth (article open, resize/rotation).
- Two testing mistakes caught and fixed before shipping, both the same shape: an unscoped
  `.artwrap` selector (three elements share that class — article, About panel, one more) grabbed
  the wrong one, first making the portrait padding rule look broken, then making the bar-centering
  read the wrong box. Both now scoped to `#article.overlay .artwrap` explicitly.
- Verified in headless Chromium: portrait padding-right reads 190px on the real article element
  with .hasPortrait; bar center matches the text column's true midpoint in both portrait (110px
  vs. 195px viewport-center) and landscape (252px vs. 466px viewport-center); a synthetic
  100-sentence article confirmed a straddling sentence (top 92.75px against a 101px header) is
  fully resolved (no straddle) after the snap animation completes. Not verified against a real
  audio-timing file live on site — first real playback is the true test of the sticky-heading
  interaction with real section lengths.

## v460 — 2026-09-23

**Ask:**
- Review switch in Settings won't turn off — toggling it only flips "Show only pending" instead,
  Review stays stuck on.
- Landscape: gap between the story and the photo when rotating mid-session (portrait →
  landscape), though opening straight into landscape looks right.
- Landscape: drag handle needs to disappear (it was triggering what looked like an iOS system
  gesture); the close X needs to sit to the left of the picture/facts panel, not on top of it.

**Implementation:**
- Root cause of the switch bug: #reviewModeRow was a `<label>` wrapping BOTH the "Show only"
  button and the switch. A label forwards any click inside it to its checkbox — so tapping the
  pill was also toggling Review's checkbox underneath it, and there was no tap that hit the
  switch alone. #offlineRow hit this exact issue in v424 and already has the fix documented:
  plain `<div class="pRow pSwitch">`, with the switch given its own minimal
  `<label class="pSwitchHit" for="reviewModeToggle">` instead of the whole row being one label.
  Applied the same pattern here.
- Root cause of the rotation gap: syncLandImgWidth() (v455) ran straight off the 'resize' event,
  which can fire before the browser has actually applied @media(orientation:landscape) — so it
  measured the photo's offsetWidth as 0 or a stale portrait value, wrote that into --landImgW, and
  nothing ever re-measured afterward. Deferred the read two animation frames past resize (and
  added orientationchange as a second trigger) so layout has settled into landscape before the
  photo is measured.
- Landscape: #artHandle hidden outright (nothing to reveal underneath in a full-screen card, and
  the reported gesture conflict). .artX repositioned clear of the photo/facts column using
  `!important`, since setArtXShift()'s inline `right` (still running every scroll tick —
  measureFly/placePeekFly aren't landscape-aware) would otherwise override a plain override.

## v459 — 2026-09-23

**Ask:**
- Remove the "Before You Explore" disclaimer popup for now.

**Implementation:**
- New DISCLAIMER_ENABLED flag (false) short-circuits the one-time gate before it shows. Markup,
  CSS, and the localStorage "seen" flag are untouched, so setting it back to true restores the
  original behavior exactly.

## v458 — 2026-09-23

**Ask (landscape only):**
- Year/name line ran into the picture; picture overlapped the text.
- Picture needs rounded corners top and bottom.
- Card edge to edge left and right; nothing of "Catholic Timeline" showing at the top.
- Picture must stay locked in place (it was scrolling off the top), and pulling down on it should
  close the card.

**Implementation:**
- Root cause of the scrolling photo: v455–v457 pinned it with position:fixed inside #article,
  which is both transformed and the scroll container — there, fixed behaves like absolute and
  scrolls with the content. Replaced with a zero-height position:sticky anchor (.artLandAnchor)
  emitted first in artBody; the photo hangs off it, absolutely positioned into the right column.
- Root cause of the overlap: .artwrap kept its 720px centered cap, so the text column and header
  were measured against the wrong box. Landscape now removes the cap and pads right by the photo's
  measured width (--landImgW, now the pure image width) + 40px.
- Card: full screen (inset 0, 100dvh), no border/radius.
- Photo: 16px inset top/right/bottom, rounded all four corners, gold hairline, touch-action:none.
- Drag-down on the photo counts as a header drag (fromHeader), so it closes the card from any
  scroll position.
- Year never wraps; name may wrap only if very long.
- No-photo 50/50 facts column moved into the same sticky anchor (a copy of Quick Facts; inline
  copy hidden), fixing the same scroll-away bug there.
- Verified in headless Chromium at 932×430: photo stays at the same position after scrolling
  600px, 16px from the card's top/right/bottom; text column ends 24px left of it; year and name on
  one line; no-photo facts panel pinned to the right half.
- Separate fix (not landscape-specific): the Report an Issue, Flag an Issue and first-visit
  disclaimer popups sat AFTER the main <script> in the file, so the code wiring them at load found
  nothing and threw — silently skipping every line after it. That's why "Report an issue" did
  nothing, Flag Issue couldn't have worked, and the disclaimer never appeared. The three blocks now
  sit before the script.

## v457 — 2026-09-22

**Ask:**
- Landscape card should look like portrait: rounded corners, full gold border, padding. It should
  animate up to take most of the screen. Hide the search box and hamburger. The picture must not
  move. With no picture, split 50/50.

**Implementation:**
- Landscape #article.overlay: 96% wide (max 1400px), centered, 94dvh, gold hairline and 34px top
  rounding restored — v455's full-bleed/square/borderless landscape rules dropped. The existing
  slide-up transform gives the rise.
- #searchRow and .hamBtn hidden via body:has(#article.open) in landscape only, matching the
  technique .hamBtn already uses for the Content Manager.
- #artLandImg inset 16px from the card's top/right, rounded and gold-bordered to match the card,
  max-width 52%; still position:fixed against the card so it does not move while the story
  scrolls. syncLandImgWidth now adds that 16px inset into --landImgW.
- No photo: .factbox column widened from 32% to half the card (50/50), same inset/rounding.

## v456 — 2026-09-22

**Ask:**
- Landscape with no picture: story on the left, Quick Facts on the right.

**Implementation:**
- fillArticleBody toggles .landFactsCol on #article when the entry has no image AND has facts
  (no facts = story keeps full width). Class is inert in portrait.
- In landscape that pins .factbox to the right edge at 32% width, full height, fixed against the
  card like the side photo, scrolling internally if the list is long; borders/radius/margins
  dropped so it reads as a column rather than a floating box, and padding-top clears the sticky
  header. .artwrap/.artSticky pad right to match.

## v455 — 2026-09-22

**Ask:**
- Landscape: article card fills the screen top to bottom; if there's a photo, it runs full height
  down the right with its width proportional to the image; the story takes the space left of it;
  year and name share one line.

**Implementation:**
- Landscape #article.overlay is now full-width, 100dvh, no radius/border (was 60% wide, 88vh).
- New #artLandImg — a second <img> of the same picture, landscape-only, position:fixed against the
  card (the card's transform makes it the containing block), top/right, height:100%, width:auto so
  the aspect ratio sets the width; capped at 55%. The hero photo, its caption and #flyPortrait are
  hidden in landscape: the fly morph is a portrait effect with nothing to do in this layout.
- syncLandImgWidth() measures the photo on load/resize into --landImgW; .artwrap and .artSticky
  pad right by that plus a gutter. Cleared when the entry has no photo, so the story runs full width.
- .ahHead switches to a row in landscape (year and name on one line).

## v454 — 2026-09-22

**Ask:**
- Photo view Ken Burns still zooms too quickly.

**Implementation:**
- Zooms lengthened from 9s to 18s each (4s holds unchanged): 132s loop of three 44s rounds.
- Curve changed from cubic-bezier(.45,0,.25,1) to a sine ease, cubic-bezier(.37,0,.63,1) — the
  old curve concentrated the motion mid-zoom, making the peak speed feel fast; sine keeps the
  middle slow while still easing into and out of each stop. Depth (1.5x) and directions unchanged.

## v453 — 2026-09-22

**Ask:**
- Photo view Ken Burns: stop for 4s after every zoom, in or out.

**Implementation:**
- kenBurnsPhoto retimed to a 78s loop of three 26s rounds: 9s push-in to 1.5x, 4s hold, 9s
  pull-back to 1x (toward 3:00 / 7:00 / 11:00), 4s hold. Both zooms use one gentle curve,
  cubic-bezier(.45,0,.25,1), so each eases out of its stop and slows before arriving.

## v452 — 2026-09-22

**Ask:**
- Photo view Ken Burns: don't speed it up — go slow, slow down at the end of the zoom, stop 4s,
  then slowly zoom out, and repeat.

**Implementation:**
- kenBurnsPhoto retimed to a 66s loop of three 22s moves: 9s push-in to 1.5x on the eyes
  (ease-out, cubic-bezier(.25,.5,.3,1)), 4s hold, 9s ease-in-out pull-back to 1x. Pull-back
  directions (3:00 / 7:00 / 11:00) kept from v451.

## v451 — 2026-09-22

**Ask:**
- Photo view Ken Burns: zoom in and slow down at the end, pause about 2.5s, then go off in another
  direction each time (3:00, 7:00, 11:00...).

**Implementation:**
- kenBurnsPhoto rewritten as a 34.5s loop of three 11.5s moves: 4.5s push-in to 1.5x on the eyes
  (strong ease-out, cubic-bezier(.15,.6,.25,1)), 2.5s hold, 4.5s ease-in-out pull-back to 1x with
  the anchor sliding toward 3:00 (95% 50%), then 7:00 (28% 89%), then 11:00 (28% 11%). Per-keyframe
  timing functions; anchor snaps back to the eyes at scale 1 (invisible). No edges at any point.

## v450 — 2026-09-22

**Ask:**
- Full-screen photo view: fade in and out gently over 1.5s. Ken Burns should zoom much farther
  in, and zoom back out in a different direction.

**Implementation:**
- #photoView now hides with opacity/visibility (not display:none) so it can transition both ways;
  1.5s opacity fade, visibility delayed on close. The image src is released 1.5s after close
  (timer cleared if reopened mid-fade).
- kenBurnsPhoto rewritten as a 12s one-way loop: scale 1 → 1.5 anchored at 50% 38% (eyes), then
  back to 1 while the anchor slides to 82% 78%, so the pull-back drifts toward the lower right.
  Anchors stay inside the frame and scale never drops below 1, so no edges show; the loop seam is
  invisible because the anchor doesn't matter at scale 1.

## v449 — 2026-09-22

**Ask:**
- Portrait: a single tap on the article picture opens it full screen on the topmost layer, audio
  keeps playing, Ken Burns continues a bit faster, zoom focused slightly above center (where eyes
  usually are), filled edge to edge with no border. Another tap closes it.

**Implementation:**
- New body-level #photoView (z-index 10000, above the audio bar). object-fit:cover with
  object-position and transform-origin both at 50% 38%; new kenBurnsPhoto keyframes, 5s
  alternate (article drift is 8s), scale 1 → 1.14 only — never below 1, so no edges show.
  Honors prefers-reduced-motion like the existing effect.
- Opens from a single tap on .artimg (artBody) or on #flyPortrait (the visible flying copy),
  portrait only; landscape keeps the existing double-tap lightbox. Tap anywhere on the view closes.
- Fix needed for "audio continues": the article's tap-anywhere-to-pause handler now ignores taps
  on .artimg — otherwise opening the picture would have stopped the narration.
- #photoView added alongside #imgLightbox to the outside-click exclusions and the flying-portrait
  mask observer, so tapping it never closes the article and the corner badge hides beneath it.

## v448 — 2026-09-22

**Ask:**
- Right-align the switches — the Review row's switch sat past the right edge, out of line with
  the Offline Access and Owner Tools switches.

**Implementation:**
- The Review row has one extra item (the Show only pill), so at the standard 16px row gaps its
  contents ran wider than the sheet and pushed the switch off the edge. #reviewModeRow now uses
  10px gaps, the pill is slightly more compact (no extra right margin), and the label won't wrap.

## v447 — 2026-09-22

**Ask:**
- Settings Review row: "Review" and "13 pending" were drawn on top of each other. Just show
  "Review 13".

**Implementation:**
- The count moved inside the row's label span ("Review 13") instead of a separate .pMeta span —
  the separate span was overlapping the shrinking .pName and pushing the switch past the edge.
  Count text is now just the number (still shows 0).

## v446 — 2026-09-22

**Ask:**
- Nothing about review mode should show on the timeline screen. Move it into the Settings menu as
  one line: "Review · 13 pending", then a "Show only" pill. Must work with 0 pending too.

**Implementation:**
- Removed #reviewBanner (markup and CSS) from the timeline entirely.
- Settings row renamed "Review Mode" → "Review"; the meta now always shows "N pending" (including
  "0 pending"); #reviewOnlyBtn moved into the row as a light-theme "Show only" pill (.reviewOnlyPill,
  filled when on), between the count and the switch.
- The pill sits inside the row's <label>, so its click calls preventDefault/stopPropagation to keep
  it from also flipping the Review switch. Turning Show only on while Review is off turns Review on;
  turning Review off still clears Show only (existing setReviewMode behavior).

## v445 — 2026-09-21

**Ask:**
- Review Mode: replace the brown "Review Mode / Show Only Pending" bar with one pill ("Review" off,
  "Pending Only" on).
- Tapping the article year in Review Mode jumps to a new status block at the bottom: largest
  sentence word count, proofread status, Submit to Proofread, and a Flag Issue button (audio
  pronunciation/timing, image, facts, mark for review — each with a note and a "Remove from public
  view" switch).
- Facts flags feed a new fact-research service: several models (Claude, Luna, Gemini) each
  independently research the question and propose a Quick Fact (add/update) or a section
  (swap/insert by position), with source link and note. No voting — a picker screen shows each
  answer; Approve, Override, or Edit the one you like, and move an inserted section up/down.

**Implementation:**
- Pill: #reviewBanner loses its label and colored bar; #reviewOnlyBtn reads Review / Pending Only.
- New longestSentenceWordCount() (same splitting/skip rules as entryHasLongSentence). Article Status
  block in fillArticleBody (Review Mode + unlocked + real article). Submit to Proofread reuses
  tkQueueQuickTask('arbitrate'). Year tap handled by a delegated click on .ahYear.
- Flag modal (#flagModal, shares report-modal styling): writes a category-tagged note into
  entry.reviewNote; sets entry.review only if the switch is on (defaults on for "Mark for review"
  only); publishes; then queues audio-generate / image-generate / fact-research unless one is
  already pending. Facts shows a change-type picker (Quick Fact / Section) sent as
  payload.changeType. tkQueueQuickTask gained an optional payload override.
- New task type 'fact-research' (TK_SERVICES, addable:false). Review screen
  tkRenderFactResearchReview: preview built with the EXISTING tkRenderFacts/tkRenderArticle so
  preview and apply share one code path; tkRenderArticle extended to render whole-section swap and
  insert (heading + body). tkFactCandidateToPatch converts a candidate to the standard patch tuple:
  quickFact update with no matching label becomes an add (per Tom); section insert translates
  Tom's 1-based landing slot to applyOnePatch's "after section N" convention (N = position − 1).
  Approve applies via applyOnePatch; same deferred publish/worklog flags as arbitrate. Pills select
  + toggle the reason (method badge Searched/From memory, source link); misses listed below.
- Verified in Node against the real client functions: quick fact add / update / update-no-match,
  section swap, and insert at slots 1, 3, and append — preview and applied result match in every
  case. Not verified live.
- Server (separate files): scripts/services/fact-research.mjs (new) and a two-line
  orchestrator.mjs registration. Needs ANTHROPIC_API_KEY passed through orchestrator.yml env.

## v444 — 2026-09-20

**Ask:**
- Approve/Override in Arbitrate Review still feels slow on every tap — can decisions be batched
  and only actually published when closing the queue, e.g. every 20 articles?

**Implementation:**
- That batching already existed for the expensive half of this (v400's deferred content-publish:
  publishToGitHub()/data.json only fires for real on the last decision in a queue, or on exit).
  What it missed: saveWorkLog() — a SEPARATE GET+PUT to workLog.json for task status/bookkeeping —
  was unconditional in all three places that call it (tkResolveArbitrateDebate,
  tkSaveArbitrateEdit, and wlResolveTasks, which the sentence-reword/auto-approve flow also uses),
  regardless of whether content-publish itself was deferred. That's the real source of "every tap
  is slow" even with v400 already live: a full GitHub round-trip on every single Approve/Override/
  Edit tap, unrelated to content.
- New tkDeferredWorkLogIds/tkFlushDeferredWorkLog(), same shape as tkDeferredPublish/
  tkFlushDeferredPublish: accumulates every touched task id instead of saving immediately;
  tkFlushDeferredPublish() now flushes both together, so the three existing exit points
  (finishing the queue, tkGoList(), closeTaskPanel()) cover this for free — no new wiring needed
  at the call sites that already trigger a flush.
- Didn't build a fixed "publish every 20" — the existing deferral already collapses arbitrarily
  many decisions into exactly 1 round-trip at the true end of a session (or on early exit), which
  is strictly fewer network calls than a fixed batch size would produce.
- Also fixes the same problem for sentence-reword's manual approve/reject (tkResolveCurrent) and
  auto-approve, both of which go through wlResolveTasks — auto-approve was already batching
  content-publish at TK_AUTO_PUBLISH_BATCH_SIZE (10) but re-saving workLog.json on every poll
  regardless; it now batches both together at the same cadence.
- Verified by simulation (Node, not the live site): 20 sequential approvals through the same
  defer/flush logic now produce exactly 1 publishToGitHub() call and 1 saveWorkLog() call, versus
  1 and 20 before this fix.

## v443 — 2026-09-20

**Ask:**
- "Couldn't find this exact wording" still firing on the St. Vincent Ferrer / Helping End the
  Schism arbitrate debate, even after the tag-stripping and curly-quote fixes — diagnose and fix
  if possible.

**Implementation:**
- Diagnosis (not confirmed against arbitrate.mjs's own source, which isn't visible from this
  file): the debate's before-text (sentence #1-2) crosses a paragraph break — the raw Edit box
  showed it as two separate one-sentence paragraphs. Likely cause: the AI proposer reads the
  article as flowing prose (a paragraph gap collapsed to a plain space) when it quotes before/
  after, while the stored text keeps a literal "\n\n" between paragraphs, so an otherwise
  word-for-word match came out one character short.
- Couldn't just collapse "\n\n" to a space in tkStripInlineTagsTracked's output, though —
  tkRenderArbitrateArticle's own paragraph split depends on that literal gap surviving in
  plainFull, and collapsing it there would merge every paragraph in a section together for
  highlighting. New tkNthIndexOfFlexibleWs instead makes the SEARCH tolerant: each whitespace run
  in the needle matches one-or-more whitespace characters in the haystack, leaving plainFull
  itself untouched. Returns the real matched {index, length} rather than a bare index, since the
  matched span can now be longer than needle.length (a "\n\n" absorbing what was one space in the
  needle) — every caller was updated to use that length instead of assuming needle.length.
- Scoped to 'article'-kind debates only (tkFindDebateSpan, tkApplyDebateText's article branch);
  facts/quotes values are short single fields with no paragraphs to cross, so they keep
  tkNthIndexOf's exact match unchanged.
- Also fixed tkDebateShownText (prefills the Edit box): it was matching raw tkNthIndexOf directly
  against the UNTOUCHED raw HTML, never tag-stripped and never whitespace-flexible, so it fell
  back to the unmodified section any time a span touched a tag or crossed a paragraph gap — even
  after tkApplyDebateText itself was fixed for the tag case. Its own comment already claimed
  parity with tkApplyDebateText; it now actually has it, sharing the same tag-strip +
  flexible-whitespace match for the 'article' case.
- Verified against a reconstruction of the actual St. Vincent Ferrer text from Tom's screenshots
  (Node, not the live site — no access to the real stored entry): the new match correctly spans
  the `<a>` cross-reference link AND the paragraph gap, and the existing link-preservation rule in
  tkApplyDebateText correctly drops the Council of Constance link since the proposed replacement
  doesn't mention it by name. Not verified live — worth confirming this debate now resolves
  cleanly after deploying.

## v442 — 2026-09-20

**Ask:**
- Wire up the "Report an issue" button so submissions actually reach Tom.

**Implementation:**
- `WEB3FORMS_KEY` set to Tom's real Web3Forms access key, replacing the
  `PASTE_YOUR_WEB3FORMS_ACCESS_KEY_HERE` placeholder. No other logic in the report-modal flow
  changed — the fetch call, fields, and modal were already wired up in a prior version and just
  needed a real key. Submissions now deliver to the inbox tied to that Web3Forms account.

## v441 — 2026-09-20

**Ask:**
- Remove the small version number next to "Catholic Timeline" in the header.

**Implementation:**
- `#versionStamp` removed outright: the span from the `<h1>`, the line that set its text, the
  Owner-Tools visibility toggle in `updateManageVisibility()`, and its CSS block. It was already
  hidden from visitors, so this only changes what the owner sees.
- The running version is still on show in Settings ("Version up to Date  v441"), which is where
  to read it now — worth knowing, since the header stamp was how we'd been confirming which build
  was live from screenshots.

## v440 — 2026-09-20

**Ask:**
- The blank blue either side of the article in landscape should be gone — the timeline should
  show down both sides.

**Implementation:**
- The narrowing was on the wrong element. v437 narrowed `.artwrap`, the text column INSIDE the
  sheet, while the sheet itself (`#article.overlay`, in the `pointer:coarse` block) stayed
  `width:100%` full-bleed — so the text moved in but the blue still ran edge to edge. Corrected:
  `#article.overlay` is now `width:60%` centered in landscape, and v437's `.artwrap` cut is
  dropped since the column simply fills the narrower sheet now.
- Centered via auto side margins against the existing `left:0/right:0` rather than by adding a
  `translateX` to the transform. That transform is animated across four states here (base, open,
  peek, expanding) and the fly-portrait maths reads it; an over-constrained fixed box resolves to
  centered on auto margins, leaving all of them untouched.
- Checked that nothing in JS assumes the sheet spans the viewport — the portrait morph and
  sticky-backdrop code all measure via `getBoundingClientRect()`, so they follow the new width.
- Tapping the now-exposed timeline either side still closes the article, unchanged.

## v439 — 2026-09-20

**Ask:**
- v425's era-label behaviour was right; just a bit more padding as the label slides off. Revert
  if that isn't possible.

**Implementation:**
- Reverted v438 (`ERA_LABEL_MARGIN` back to 8). That was the wrong lever and a provable no-op for
  this case: simulating an era entering from the screen edge gives byte-identical label positions
  at 8 and 24, because the era-bounds clamp binds first and the viewport inset never gets a say.
- The gap Tom was actually describing is `.era span`'s own side padding — the clamp rests the
  SPAN's edge on the era divider, so that padding is the gap between divider and text. 8px -> 22px.
  Verified this one does move the gap, unlike v438's.
- No behavioural change otherwise: the v425 slide-off is exactly as it was.

## v438 — 2026-09-19

**Ask:**
- Era label edge padding (the min gap from the screen edge before a label starts riding off, per
  v425) should be 3x what it currently is — "Age of Martyrs" was reading flush against the edge.

**Implementation:**
- `ERA_LABEL_MARGIN` 8 -> 24. Single constant, used symmetrically on both edges in
  `updateEraLabels()`, so both sides got wider at once.

## v437 — 2026-09-19

**Ask:**
- Narrow the article box by 40% too, not just the fact box — the outer story container, still
  landscape only.

**Implementation:**
- `.artwrap` gets its own landscape-only rule: `max-width:432px` (40% off its 720px base),
  still centered by the `margin:0 auto` it already had. Portrait untouched.
- `.factbox`'s separate 60%-of-parent cut from v433 was dropped in favor of filling 100% of the
  now-narrower `.artwrap` — stacking both independent 40% cuts would have compounded to roughly
  260px, too narrow to read a label and its value side by side.

## v436 — 2026-09-19

**Ask:**
- Saints search box: ignore "st", "st.", "Saint", "Saints" as noise words.
- "ro be" should find Robert Bellarmine — space-separated fragments, all required, each
  matching anywhere (not as one contiguous substring).
- Apply the fragment matching to all search boxes.

**Implementation:**
- New shared `SEARCH_STOPWORDS` ('st','saint','saints','sts' — 'sts' added alongside Tom's four
  since `spDisplayName()` already treats it as the same honorific for display), `searchFragments()`
  and `fragmentsMatchAny()`, used by both `spRows()` and `brRows()`. Replaces their old
  `spNormalize(e.n).includes(q)` whole-string check, which required the ENTIRE query as one
  contiguous substring — "ro be" never matched "Robert Bellarmine" there before this.
- Real prior bug this fixes: entries store the name as "St. ___" literally, so a reader who
  typed "Saint" (spelled out, as many naturally would) got zero results — "saint" never appears
  as a substring of "st. ___". Verified: "saint augustine"/"st augustine" and "saints cosmas"
  now both find their entries; "st"/"saint"/"st." typed alone now fall back to showing
  everything (frags empty) rather than matching nothing.
- The timeline's own `#tlSearch` already did per-fragment AND-substring matching (each parsed
  term independently required, found anywhere in the field) — that part didn't need changing.
  Only the stopword drop was missing: `parseSearchQuery()` now skips a plain (unquoted,
  non-excluded) token via `isStopwordTerm()`, which tolerates the trailing period `fold()`
  leaves on "St." that `spNormalize()` would otherwise strip. A quoted `"saint"` is a deliberate
  whole-word search and is left alone.
- Left out of this pass, pending confirmation: the Manage-side search boxes (`#mSearch`,
  `#mfSearch`, `#logSearch`, `#lpSearch`) — CMS/owner tools rather than the three reader-facing
  list searches this was actually about. Say if any of those should get the same treatment.

## v435 — 2026-09-19

**Ask:**
- Slow the timeline travel animation down a little more.

**Implementation:**
- `animateScroll()`'s duration multiplier 2 -> 2.5 (v420 had doubled it from the original; this
  is a smaller further step, not another doubling). Range is now roughly 1050-2875ms by distance,
  up from 840-2300ms.

## v434 — 2026-09-19

**Ask:**
- Give every category a search box, with recent searches kept separate per category.

**Implementation:**
- Browse panel gains the same search shell as Saints (`#brSearch`/`#brSearchClear`/`#brRecentBox`),
  inside `.panelHead` for the same reason — the compact layout pulls it onto the title row. The
  `.listPanel .panelHead .spSearchWrap` layout rules were Saints-scoped and are now shared, so
  Browse's compact header is title + pill + search + × like Saints', answering v433's open
  question: no empty space and no Browse-only special case.
- `brRows()` filters on the entry name OR the category's own last-column value (`cfg.lastValue`),
  so "France" in Councils and "Poland" in Eucharistic Miracles match by the same text visible in
  the list. Verified across name and region matching.
- Recents are keyed per category — `ct-browse-recent-searches-c|p|u|m|e` — so Councils' history
  never appears while browsing Persecutions, and none of them mix with the Saints list
  (`ct-saints-recent-searches`) or the timeline's. Same promote-don't-duplicate and cap-at-5
  behaviour, and the term is pushed on a row tap, matching Saints.
- Placeholder is set per category on open ("Search councils", "Search persecutions", ...).
  Search clears on open; sort/filter/scroll still carry over as before.

## v433 — 2026-09-19

**Ask:**
- The compact slide-out treatment should cover every category, not just Saints.
- Undo v432's article-width reduction — the 40% was meant for the Quick Facts box (the bordered
  panel inside the story), and only in landscape.

**Implementation:**
- Reverted `.artwrap` to its original flat `max-width:720px`.
- `.factbox` instead gets `width:60%` centered under `@media (orientation: landscape)`. Portrait
  keeps full width, where there is no room to spare.
- Both left-slide list panels now carry a shared `listPanel` class, and the whole compact media
  block was retargeted from `.saintsPanel` to `.listPanel` and relocated below `.browsePanel`'s
  own base rules so its top/max-height overrides land without extra specificity. Browse rows are
  already `class="spRow brRow"`, so the shorter-row rule reached them unchanged.
- `setSpChipsOpen`/`syncSpChipBand` generalised to `setChipsOpen(prefix, on)`/`syncChipBand(prefix)`
  keyed on 'sp'/'br'; the old Saints names remain as thin wrappers so existing call sites read
  unchanged. Browse gets its own `#brChipBand` pill, wired to open/close/render the same way.
- A category with no chips of its own (Persecutions, Events today) hides its pill row rather than
  showing a dead control — `syncChipBand` sets `hidden` from whether any chip exists.
- `body.saintsPanelOpen` renamed `listPanelOpen` and now toggled by both panels, so the app title
  slides clear of either.

**Open question:** Browse has no search box, so its compact header is just title + pill + ×, with
the row that Saints spends on search left empty. Options: leave it (simplest), pull the pill up
onto the title line for Browse only, or give Browse a search box of its own. Say which.

## v432 — 2026-09-19

**Ask:**
- The All/Feast view reads "Saint's" in the compact layout — drop the possessive.
- Point the pill arrow down and make it slightly larger.
- The article overlay runs the full width of the screen; make it 40% narrower, centered.

**Implementation:**
- Compact hides the italic second half of the title, which left "Saint's Feast Day" as a bare,
  dangling "Saint's". `renderSaintsPanel()` now wraps only the apostrophe in a `.spPoss` span,
  which the compact media query drops — so the word reads "Saints" there and the full-height
  title is byte-identical to before. One string, no second copy to keep in step. Verified across
  all five title variants.
- `.spChipBandArrow` path flipped to a down triangle, 13px -> 16px.
- `.artwrap` max-width `720px` -> `min(720px, max(60vw, 340px))`: 40% narrower and still centered,
  with a 340px floor so it doesn't collapse to a column on a narrow portrait phone, and the old
  720px still acting as the ceiling on a wide desktop window. `#manage .artwrap`'s 900px override
  is untouched.

## v431 — 2026-09-19

**Ask:**
- Center the pill under the category word itself, tightly spaced.
- Bring the search box down so it is vertically centered against the category/pill pair.
- Take the panel all the way to the top, and move "Catholic Timeline" right so it stays visible
  while the panel is open.

**Implementation:**
- `.spChipPillRow` moved inside `.spTitleWrap`, which becomes a centered flex column in compact
  mode (`gap:3px`) — so the pill centers on the category word rather than on the panel, and the
  two read as one unit.
- `.panelHead` gets an explicit `align-items:center`, which puts the search box and the × on the
  vertical midline of the title+pill stack instead of level with the title alone.
- Compact `.saintsPanel` top `46px + safe-area` -> 0 and max-height -> `100vh`; rounded right
  corners unchanged.
- The panel now covers the header's left end, so `body.saintsPanelOpen h1` translates the app
  title right by half the panel's width, on the same easing curve and duration as the panel's own
  slide so the two move together. The class is toggled unconditionally in `openSaintsPanel()`/
  `closeSaintsPanel()`; only the compact media query has a rule for it, so it is inert elsewhere.

## v430 — 2026-09-19

**Ask:**
- Keep the sort column headers.
- Drop the gold band at the foot; move the category up nearer the top and put a gold pill with
  an arrow centered tightly underneath it. There was unused room at the top.
- Let the panel run to the full bottom of the site, keeping its rounded corners.
- Slightly shorter rows.

**Implementation:**
- `#spChipBand` moved out of the panel foot into a new `.spChipPillRow` directly under
  `.panelHead`, restyled from a full-width band into a centered rounded pill. While the sheet is
  up the row goes `visibility:hidden` rather than `display:none`, so the rows below it don't jump
  by its height each time the sheet opens.
- Compact `.saintsPanel` padding-top 22px -> 10px, `.panelHead` padding-bottom 18px -> 0, title
  26px -> 22px, and max-height from `100vh - 78px` to `100vh - 46px - safe-area-top` so the panel
  reaches the window foot. `border-radius:0 26px 26px 0` untouched.
- `.spRow` vertical padding 11px -> 8px in compact. `--rowH` is re-measured off a real row on
  every render, so the sticky group label and the infinite-loop maths follow automatically —
  there is no constant to keep in step.
- `.spListWrap` gains a safe-area bottom pad, since the list now ends at the physical screen edge
  rather than 78px above it.
- Budget check at the new numbers: ~10 rows at 540px viewport height, 6-7 on a landscape phone
  (390-430px) — up from roughly 4 before this pass. The sort header stays, as asked.

## v429 — 2026-09-19

**Ask:**
- When the Saints panel is short on space (ten rows or fewer), buy back room: drop the subtitle
  and move the search box up beside the title, ending before the close ×.
- Turn the chip bar into a sheet that slides up from the bottom and retires once a selection is
  made. The bottom quarter-inch becomes a gold band naming the selection in white with an arrow
  hinting at the sheet; the band disappears while the sheet is up, and the sheet reaches the
  very bottom.

**Implementation:**
- The Saints search box now lives inside `.panelHead` rather than as a sibling below it. At full
  height `.saintsPanel .panelHead` wraps it to its own full-width line (`order:3; flex:0 0 100%`)
  so nothing looks different; the compact layout re-orders it between title and × instead. Only
  this panel's markup moved — Browse and Task keep theirs as siblings.
- Compact layout is gated on `@media (max-height:760px)`, roughly where the fixed chrome stops
  leaving ten rows. Phones in portrait and tablets stay on the full layout; landscape phones and
  short desktop windows get the compact one.
- `.spChips` becomes `position:absolute; bottom:0` in compact mode, so the list keeps the height
  the bar used to take, and rides in on a transform under `.saintsPanel.chipsOpen`. New
  `#spChipBand` takes its place in flow.
- `setSpChipsOpen()`/`syncSpChipBand()` handle raise/dismiss and the label. The sheet closes on a
  chip pick, on Learn More, and on any pointerdown in the list. Both look their elements up by id
  rather than closing over consts — they are called from `renderSaintsPanel()`/
  `openSaintsPanel()`, defined earlier in the file, so a const declared at their own definition
  point would sit in its temporal dead zone for any call that ran first.

## v428 — 2026-09-19

**Ask:**
- Settings update row: show the version number right after "New Version", with the Update button
  still on the right. Drop the right-hand arrow on the up-to-date state, make the version number
  black like the rest of the row, and have it read "Version up to Date  v4NN".
- Make the Offline Access disclosure triangle bigger.

**Implementation:**
- `.pChev` removed from `#updateBtn`'s markup (the other two rows that navigate, Install and
  Manage, keep theirs). `setPendingReload()` no longer hides `#updateCur` — the version number
  now holds its slot in both states, so the row reads "Version up to Date  v427" or
  "New Version  v433  [Update]".
- `#updateCur` overrides `.pMeta`'s dimmed grey with #111827. It is the row's actual answer
  rather than a secondary note, unlike Review Mode's "13 pending", which stays grey.
- The up-to-date branch of `checkVersion()` now resets `#updateCur` to `APP_VERSION`; a previous
  check could otherwise leave a newer pending number sitting next to "Version up to Date".
- `.pCaret svg` 17px -> 24px.

## v427 — 2026-09-19

**Ask:**
- Put changelog entries in index.html's header in a set format, then have a daily service pull
  them into CHANGELOG.md and trim the header.

**Implementation:**
- New sentinel-delimited staging block in this header (see the prose above it), plus
  `scripts/sync-changelog.mjs` and `.github/workflows/sync-changelog.yml` running it daily.
- Entries start here rather than in CHANGELOG.md because index.html is the file a chat session
  can edit and hand back whole — v420-v426 had all shipped without ever reaching CHANGELOG.md.
  This release backfills them.
- Prunes by version number, never by age, and asserts every version it drops is present in
  CHANGELOG.md first: a run that fails for a week loses nothing, and a second run the same day is
  a no-op. Rewrites only the span between the sentinels; aborts if either is missing or doubled.

## v426 — 2026-09-19

**Ask:**
- Tapping the search box should place the cursor on the first tap, not the second.
- Any tap, drag or scroll outside the search box or its dropdown should close the dropdown.
- Readers who pinch-zoom get stuck; unzoom automatically on the common paths.

**Implementation:**
- `#tlSearch`'s focus handler no longer calls `runSearch()` inline. Building the dropdown
  synchronously while the browser was still settling focus is what made the first tap land the
  focus (recents appeared) without landing a usable caret. Deferred with `setTimeout(..., 0)`.
  Best-supported explanation rather than a confirmed one — `user-select`, stray `blur()` calls,
  the hamburger's outside-handler and the viewport-resize handler were all ruled out first, but
  this was not reproducible off-device.
- New `closeSearchResults()`, wired to a capture-phase document `pointerdown` (anything not
  inside `.searchwrap`) and to `viewport`'s scroll. Capture + pointerdown for the same reasons
  the hamburger menu's own outside-handler uses them: it still fires for handlers that
  stopPropagation, and for touch-scrolling that never produces a click. Also drops the keyboard.
- New `resetPageZoom()`. There is no API to set page zoom, so it momentarily adds
  `maximum-scale=1, user-scalable=no` to the viewport meta (making the browser snap back) and
  restores the original 350ms later, so pinch still works immediately after. Called from
  `focusEntry()` and `closeArticle()` — navigation moments, not a timer, so a deliberate zoom is
  never yanked away mid-read. No-op below scale 1.01.

## v425 — 2026-09-19

**Ask:**
- Era labels pop off screen all at once when the era gets cramped; they used to slide off
  holding their padding. Same in both directions.

**Implementation:**
- `updateEraLabels()` now clamps the label's center into its era's own bounds
  (`[eraLeft + w/2, eraRight - w/2]`) instead of hiding it when the visible slice is too narrow.
  While there is room the clamp doesn't bind and the label stays centered in the visible slice;
  once the slice narrows it comes to rest against its era's boundary and rides it off the screen
  edge. This is the same result the old `position:sticky` produced at the edges (its containing
  block did the clamping), now with the centered behaviour through the middle that sticky could
  not give. Era narrower than its own name at the current zoom falls back to the band's midpoint.
- Reverted v423/v424's opacity fade on `.era span` — nothing hides anymore.

## v424 — 2026-09-19

**Ask:**
- Offline Access should only appear when Owner Tools is on.
- Add a blue triangle after "Offline Access": tapping the row from the left edge through the
  triangle expands the note below and flips the triangle; remember the state. Tapping right of
  the triangle toggles the switch.
- The Font Size label should match the other rows' font face.

**Implementation:**
- `#offlineRow` and `#offlineNote` now follow `unlocked` in `updateManageVisibility()`, the same
  rule as Review Mode and Manage. Note this removes the only control that starts the service
  worker from ordinary visitors — anyone who already enabled it keeps it, since the stored
  `offline-access` preference and its registration are untouched.
- The row stopped being a `<label>`: a label wrapping the whole row claims every tap on it for
  the checkbox, caret included. It is now a plain div holding `.pDisclose` (tile + name + caret,
  a real button) and `.pSwitchHit` (a `<label for>` filling the rest out to the switch).
  Disclosure state persists in `localStorage` under `offline-note-open`, collapsed by default.
- `.pSpecimen` lost its `font-family:'EB Garamond'` override (it was deliberate once — the label
  doubled as a live size specimen). It still scales with the stepper, just in system-ui now.

## v423 — 2026-09-19

**Ask:**
- Era labels arrive chopped mid-word when an era scrolls in from the left.

**Implementation:**
- Superseded by v425 — see there. This release hid the label whenever its visible slice was
  narrower than the label itself, which stopped the chopping but introduced the popping v425
  fixes properly.

## v422 — 2026-09-19

**Ask:**
- Move the Update button onto the same line as the version row, replacing "Available".

**Implementation:**
- `#updateActionBtn` moved inside `#updateBtn` as an inline `.pUpdateInline` pill and is no
  longer its own button — a tap anywhere on the row already reaches the row's own handler, which
  reloads whenever `pendingReload` is true, so its separate click listener was removed.
  `setPendingReload()` now also hides `#updateCur` and `.pChev`, whose spot the pill takes. Label
  text shortened to "New Version".

## v421 — 2026-09-19

**Ask:**
- Era labels that have room should stay centered in the visible part of their band.

**Implementation:**
- `.era span` moved off `position:sticky` onto JS positioning via a new `updateEraLabels()`,
  scroll-driven like `updateBandIconFade()`/`updateCenterYearBadge()`. Sticky could only clamp to
  a flat offset from the screen edge, so an era wider than the viewport sat pinned at that edge
  for most of the scroll through it.

## v420 — 2026-09-19

**Ask:**
- Timeline travel should ease in and out, and run about twice as long.

**Implementation:**
- `animateScroll()`'s duration doubled (now roughly 840–2300ms by distance). The ease curve was
  already a slow-start/slow-end cubic; at the old 420–1150ms range it read as a near-linear snap.

## v419 — 2026-09-18

**Ask:**
- Settings → New Version Available: remove the explanatory paragraph below it, replace with a
  button that says "Update".
- New checkbox: "Offline Access" — stores the entire app on the phone.
- Service worker should only pull refresh data over Wi-Fi, not cellular.

**Implementation:**
- Settings panel: the `updateNote` paragraph ("Tap to reload. Unsaved Manage edits will be
  lost...", plus the iOS swipe-away fallback line) is gone entirely, replaced with
  `#updateActionBtn`, a dedicated "Update" button shown only while a reload is actually pending.
  `setUpdateNote()` is gone; `setPendingReload(bool)` now toggles both the flag and the button's
  visibility in one place. The row itself (`#updateBtn`) still reloads on tap too when pending,
  unchanged — the new button is an explicit, unambiguous second way to do the same thing, not a
  replacement wired differently underneath.
- Offline access is now opt-in, not automatic: a new "Offline Access" toggle in Settings (outside
  Owner Tools — this is for every visitor), off by default, persisted to localStorage. Turning it
  on registers `sw.js`, requests persistent storage, and kicks off the media warm-up; turning it
  off actually unregisters the service worker and clears both caches, so the switch reflects
  reality rather than just hiding a toggle while everything already pulled stays put. The
  always-on registration from v415 is gone — `enableOfflineAccess()`/`disableOfflineAccess()`
  now gate everything behind the stored preference, checked once on load and whenever the
  checkbox changes.
- Wi-Fi-only gating for the bulk media pull, via `isOnWifi()` (`navigator.connection.type`).
  **Real platform limitation, worth being direct about:** the Network Information API this
  relies on has never been implemented in Safari/iOS at all — Apple's own choice, for privacy
  reasons — so this can only actually distinguish Wi-Fi from cellular on Android Chrome.
  Everywhere else, including Tom's own iPhone, there is no way for a web page to ask this
  question, so `isOnWifi()` returns `true` (doesn't block) rather than silently prevent the
  offline feature from ever working on a platform that could never satisfy a stricter check. In
  practice, on iOS this restriction is a no-op — the honest fix, if wanted, is a native-level
  control (e.g. iOS's own Low Data Mode) rather than anything a web page can enforce itself. On
  a platform where it works, a bail for "not on Wi-Fi" does NOT count as a completed run (the
  24h throttle timestamp is only set after an actual attempt), so it retries next time this is
  called rather than sitting out a full day for a check that never got to run.

---

## v418 — 2026-09-18

**Ask:**
- Split the header changelog out of `index.html` into this file; leave one short comment behind
  explaining where to find it.
- Going forward, keep what Tom actually asked for separate from the technical implementation
  notes within each entry.
- Stop tracking version/date inside `index.html`'s comment.
- Write the new convention up in a project doc, and recommend which one it belongs in.

**Implementation:**
- Moved the entire former header comment — everything under "Full history through v417" below
  — into this file verbatim. No rewording, no retroactive reformatting into the Ask/
  Implementation shape; see the note above on why.
- Discovered mid-change, and worth flagging clearly: `index.html`'s Manage → Logs tab reads
  `changelog.json`, which a GitHub Action populates by parsing this exact header comment
  (VERSION/DATE/CHANGES) on every push to `main`. A bare pointer comment with no VERSION:/
  DATE:/CHANGES: labels would likely have gone right on being "successfully" pushed while
  silently breaking that Action, without anything here surfacing the failure. So the "stop
  tracking version/date" part of the ask is only partly done: the stub below keeps the
  VERSION/DATE/CHANGES *shape* (for that Action to keep parsing), but the CHANGES content
  itself is now just a one-line pointer rather than the full text. I can't see the Action's
  actual parsing logic from inside this file, so this is a reasonable-assumptions fix, not a
  verified one — worth confirming Logs still populates after the next push, and worth pointing
  me at the Action's YAML directly if a cleaner version (e.g. reading CHANGELOG.md instead) is
  wanted later.
- New doc: `app-engineering-skill.md`. Recommended over the alternatives already in the
  project — PROJECT-STATE.md explicitly delegates "how anything works" to linked docs rather
  than explaining process itself ("for *how* anything works, follow the links out to the
  detailed doc rather than re-explaining it here"), and content-authoring-skill.md /
  json-import-skill.md are both specifically about saint/entry content, not the app's own code.
  None of the four existing project docs are about engineering the app itself, which is what
  this rule (and future ones like it) actually govern. PROJECT-STATE.md's "Skill docs" section
  updated to list the new file alongside the other two, so it stays discoverable the same way.

---

## Full history through v417

*(Preserved exactly as it read in index.html's header comment prior to the v418 split above —
a single running list rather than one heading per version; older entries are folded in inline
once they'd aged past needing full detail, e.g. "v315/v314/v313 (unchanged): ...".)*

VERSION: 417
DATE: 2026-09-17T17:40:00-05:00
NOTE: this file has TWO version numbers and BOTH must be bumped every build — this comment, and
`const APP_VERSION`, which is what the app displays and what update-detection compares.
CHANGES:
- Offline access now proactively pulls images and audio too, not just whichever ones happen to
  get viewed (confirmed same-origin, so this is safe/expected to work for all of them). sw.js
  gained a second, separate cache for media using stale-while-revalidate (serve the cached copy
  instantly if there is one, refresh it in the background regardless) — kept deliberately apart
  from the page/data.json's network-first cache so neither strategy can interfere with the other.
  index.html now walks every entry's image/audio/timing-json on load and fetches each one
  (throttled, 4 at a time) so the service worker's fetch handler catches and caches them — once
  every 24h, not every single app open. Also requests persistent storage now that the media
  cache can genuinely grow to some size.
- Fixed an image that failed to load while offline staying broken even after the connection came
  back. A browser never retries a failed <img> on its own — added retryBrokenImages(), which
  resets `src` on anything currently broken, triggered on the 'online' event and, as a defensive
  second trigger since iOS Safari doesn't always fire connectivity events reliably, on
  visibilitychange too.
- Offline access: added sw.js (a new file — must be uploaded to the repo alongside this one, same
  folder as data.json) and registered it here. Caches the page and data.json so losing the
  connection shows the last-synced version instead of the site being unavailable. Deliberately
  network-first, not cache-first, so the existing reload-driven update check is unaffected — see
  sw.js's own comments, and the updated comment above checkVersion() below. Only registers on a
  real web host, never inside the Claude artifact sandbox.
- Two features opened up from Review Mode only to everyone: the center-year readout on the
  timeline axis, and the Ken Burns slow zoom/drift on article hero photos (the latter had been
  sitting behind Review Mode since v213 while it was being evaluated).
- Landscape mode: church dome image hidden, title shrunk, and the search box pulled up out of
  its own row (fixed-positioned to the header's left edge, since it lives in a separate DOM block
  below header) so search, "Catholic Timeline", and the hamburger/gear button all share one
  compact header row — giving the timeline the vertical room that used to go to a second row.
- Center-year badge font bumped one more point (16.5px → 17.5px).
- Tick label fade (the "400"/"500" hide-near-center effect) slowed and softened: .ticklbl's
  opacity transition went from .15s ease to .5s ease-in-out.
- Center-year badge: fade-safe-zone widened from 30px to 40px (CENTER_YEAR_SAFE_ZONE), and the
  number's own font size bumped one point (15.5px → 16.5px).
- Fixed the center-year badge sometimes showing a nearby "900"/"1000" tick label half cut off.
  The badge had a 130px min-width left over from the old gradient design, but the JS fade that
  replaced that gradient only hides a label within 30px of center — so a label sitting 30-65px
  out (still under the now-wider-than-that solid box, just outside the zone that fades it) was
  visually clipped by the box's edge instead of cleanly hidden. Removed the min-width; the badge
  now hugs its own text (padding only), which keeps it well inside the zone that already fades
  labels to invisible, so nothing can be partially covered again.
- Fixed era band titles ("EARLY MIDDLE AGES" etc.) sometimes not showing on screen at all, or
  showing off to one side instead of where expected. Root cause: .era had overflow:hidden, which
  made IT (rather than #viewport) the reference frame for its own label's position:sticky —
  since .era never actually scrolls on its own, the label just sat at its plain flex-centered
  position (the midpoint of that era's entire date range, which spans centuries and can be
  thousands of px wide), landing wherever that happened to fall relative to the current scroll
  position — often far off to one side. .era span's sticky rule (left:8px/right:8px) was already
  exactly the intended "slide freely, catch 8px from the screen edge, release once the era's own
  right boundary pushes it back into motion" behavior — it just couldn't reach its real scrolling
  ancestor. Removed .era's overflow:hidden and it now works as designed.
- Fixed the center-year badge sometimes showing a "400"/"500" tick label half-faded/half-sharp
  as it scrolled past. Cause: the old background gradient masked whatever pixels happened to sit
  under its fade zone, with no guarantee that lined up with a label's actual boundaries — a label
  straddling the zone showed partly clear, partly faded. Removed the gradient (badge background
  is now a flat solid fill) and replaced the masking with a per-label check instead: each
  .ticklbl now fades to fully hidden, as one atomic unit, once its own center comes within 30px
  of true screen-center (CENTER_YEAR_SAFE_ZONE), and fades back in once it clears that zone —
  .ticklbl's new `transition:opacity` is what turns that plain threshold snap into an actual fade
  rather than a hard pop. Still gated on Review Mode; ordinary visitors never run this check.
- Center-year badge, four tweaks:
  1. Background color-matched to .timehead's own background at that row (rgba(11,22,48,.97),
     the exact value its gradient lands on near its bottom edge) instead of a separately-guessed
     shade — the badge now reads as part of the surface rather than a pasted-on rectangle.
  2. Widened ~30% via an explicit min-width (130px, was implicit padding+text sizing only), so
     the transparent-to-solid fade begins further out from center.
  3. Replaced the plain vertical tick mark with a small downward-pointing notch that reads as
     the axis's own gold line bending down to a point — two stacked CSS border-triangles from
     one shared top-center origin (outer solid gold, inner solid navy matching the badge's own
     fill, sized/positioned so only a thin constant-width gold rim shows along the two slanted
     sides before converging to a solid gold tip). Positioned right at y:58, .axis's own
     border-bottom row, so it visually interrupts and bends that line rather than floating near it.
  4. Scroll-room padding at both ends of the whole timeline widened from 40/60 years to 250 years
     each side (START -60→-250, END 2070→2260, ERAS's first/last entries synced to match per the
     existing hand-sync note) — the old buffer wasn't enough for centerAndFocus() to truly center
     an entry near either edge at typical viewing zoom; scrollLeft would just clamp instead.
- Fixed the center-year badge (v405) not showing at all. It was placed AFTER #canvas in the
  markup, and #canvas is very tall — the whole vertical stack of every category lane. Sticky
  positioning only pins an element once scrolling has carried it PAST its natural, pre-stick flow
  position; with that natural position sitting below the entire tall canvas, the badge would only
  ever appear if scrolled all the way to the bottom of the timeline, which reads as "never shows"
  under normal use. Moved it to be #canvas's PRECEDING sibling instead (still zero-height, so no
  layout shift) — its natural position is now already at the very top, so it's pinned from the
  first frame regardless of vertical scroll. z-index:30 keeps it painting above #canvas either way.
- Fixed the center-year badge (v404) drifting instead of staying locked to the center of the
  screen. Root cause: it was nested inside .axis, and .axis's width is set in JS to match the
  ENTIRE scrollable canvas (thousands of px for a 2000-year span) — so the sticky left:0/right:0
  centering trick was resolving against that huge width instead of the actual screen width, and
  only appeared to work near wherever its "natural" flow position happened to fall. Moved it to a
  persistent sibling of #canvas (a direct child of #viewport) instead, so its containing block is
  the true visible viewport at all times — now genuinely locked to the center regardless of
  scroll position. Also no longer recreated on every render() call (it used to be torn down and
  rebuilt inside .axis's DOM on every re-render); it's static markup now, just its text updates.
- Fixed the axis's gold border-bottom line reading as dimmed directly under the badge. The badge's
  solid background previously extended the full 28px axis height, painting straight over that
  1px gold line where the two overlapped. Inset the badge 2px top and bottom so it never reaches
  that row — the line now stays fully bright the entire width, including behind the badge.
- Added the center-year readout on the timeline axis — Review Mode only (body.review-on;
  invisible to regular visitors), so it's an owner navigation aid, not a public feature. Shows
  whatever year sits at the true horizontal center of the screen and ticks through it live as
  the timeline is dragged/flung, via the existing centerYear()/scroll-driven update pattern
  (same rAF-throttled approach as the band-icon fade just above it in the code). Redesigned away
  from a pill-outline look: a solid dark plaque across the center 50% of the badge's own width,
  fading to fully transparent over the outer 25% on each side — no border/outline at all. Sits
  above the ordinary "400"/"500" century tick labels (z-index + DOM order), so one sliding
  underneath fades as it nears the gradient zone and disappears once it's under the solid center,
  purely from that stacking + gradient — no separate per-label fade logic needed. Stays centered
  on screen throughout the whole horizontal scroll range via `position:sticky; left:0; right:0`
  on a full-width child of .axis (the standard "sticky marker inside a horizontally-scrolling
  strip" trick), not JS-computed positioning, so it tracks scroll smoothly even during a fast
  fling. Font bumped slightly (13px → 15.5px) and bolded to stand out from the plain tick labels.
- Timeline viewport no longer rubber-bands vertically. Dragging past the top (or bottom) of the
  era band/axis/lanes stretched the whole canvas downward, revealing blank navy background above
  the era band before it snapped back — the classic iOS elastic-overscroll bounce, playing out on
  the .viewport div itself, not the page. `overscroll-behavior-y:contain` only stops that bounce
  from also chaining up to scroll the page (which can't scroll anyway, body is overflow:hidden) —
  it doesn't suppress the local bounce. Switched to `overscroll-behavior-y:none`, which suppresses
  the bounce itself. Normal vertical scrolling between category lanes (Saints/Councils/etc.) is
  untouched — this only removes the ability to drag past the actual top/bottom boundary.
- Auto-approve moved server-side for real this time. Tom: "I'm not going to do approvals" — v401's
  batching still depended on his phone's browser being open to do the actual approving and
  publishing; he doesn't want that dependency at all going forward, not just for the current
  backlog. Redesigned across three files:
  - index.html: the "Auto-approve split sentences" checkbox is read ONCE, at Add Task time, into
    the queued task's payload.autoApprove — a per-task decision made when queued, not something
    re-checked later by whatever the checkbox happens to say whenever the task eventually runs.
    The checkbox itself still lives here (Tom: "approval logic belongs in the index") — only the
    EXECUTION for an auto-approved task moves server-side. tkAutoApproveSentenceRewords() (the
    v401 client-side batched-publish mechanism) is untouched and still runs, but now only as a
    legacy fallback for tasks queued the old way (including ones already sitting in workLog.json)
    — a task queued with the new flag never reaches 'proposed' at all, so that function simply
    never sees it. Corrected the checkbox's label, which was no longer true.
  - scripts/services/sentence-reword.mjs: task.payload.autoApprove true skips the spawned-review-
    task path entirely. Applies its own patches directly to dataJson via a new
    applySentencePatchToSections/applyPatchesToEntry — a straight port of index.html's
    patchTextInSections (v397's relaxed anchor rule included) — clears stale audio, and returns
    dataDirty:true instead of spawning anything. Verified against the real link-bearing patches
    from the 2026-09-16 workLog: all 13 apply cleanly with every link intact; a synthetic partial-
    apply case (one patch matchable, one deliberately stale) applies the one it can and flags the
    entry for review via entry.review/reviewNote, same as the client-side v399 fix, rather than
    silently discarding the failure; a link-cutting span is still correctly refused. KNOWN GAP,
    stated plainly in the file: this clears entry.audio but does not delete the orphaned audio/
    timing files from the repo the way the client's publishToGitHub()\u2192purgeStaleAudioFiles()
    chain does — worth a follow-up if that becomes a real nuisance.
  - scripts/orchestrator.mjs: new DATA_COMMIT_BATCH_SIZE (10, env-overridable). A dataDirty task
    accumulates rather than commits immediately; once the count reaches the threshold, the commit
    happens and covers the whole group in one push. A final flush after the run handles a partial
    group at the end (7 of 10, say) — the server-side equivalent of tkFlushDeferredPublish (v398).
    Went further than a bare flush: if a batch's commit FAILS, every task already optimistically
    marked 'done' in that group is retroactively corrected to 'error' with an honest message,
    not left claiming success for content that never actually reached GitHub — the one prior task
    that triggered the attempt gets the same correction through the existing shared
    if(!published) path, so nothing is double-handled.
    Verified end-to-end in a sandboxed two-repo setup (a real bare "remote" to push to, not just
    reasoning about git): 13 tasks with a working remote produced exactly 2 content commits (10,
    then 3) with every task 'done' and all 13 entities actually present in the pushed data.json;
    the same 13 tasks with NO remote configured (forcing every push to fail) ended with all 13
    correctly marked 'error' and zero false "done" statuses; a 4-task run exercised the final-
    flush-only path with a working remote; DATA_COMMIT_BATCH_SIZE=3 confirmed the threshold is
    actually configurable, not hardcoded despite being named as a constant.
- Tom asked for automated reword approval that publishes every 10 articles instead of by hand.
  Auto-approve already existed (the checkbox); what was missing was batched publishing. Fixed:
  tkAutoApproveSentenceRewords() now always defers (wlResolveTasks(..., {deferPublish:true})) and
  decides for itself when to actually flush, once dirtyEntryIds — everything approved but not yet
  published, accumulated across however many poll cycles it took — reaches TK_AUTO_PUBLISH_BATCH_SIZE
  (10). Reuses tkDeferredPublish/tkFlushDeferredPublish exactly as manual approve (v398) and
  proofread (v400) already do, so the same safety net applies for free: finishing a run, backing
  out of Review, or closing the panel all still flush whatever's pending — a partial batch under 10
  when a run ends is never left stranded unpublished. Verified by simulation: 23 approvals trickling
  in across 8 poll cycles produced exactly 2 real batch publishes near size 10, plus one final flush
  for the last 1 — not 23 individual commits, and nothing left unpublished.
- Closed a gap this surfaced: publishToGitHub() and the audio-purge chain it calls on success
  (audioPathExistsOnGitHub, audioUrlExists, ghDeleteFile) were the one major network path that
  never got fetchTimeout in v392 — they only ever ran once per manual tap, so a hang was a rare
  annoyance, not a stuck-forever bug. Auto-approve now calls this chain unattended, repeatedly,
  for as long as a run keeps going, which is exactly the shape of bug v392 fixed everywhere else.
  All five raw fetch() calls in this chain now go through fetchTimeout, same 15s bound as the rest
  of the app, with AbortError worded as a timeout rather than a token/permissions problem.
- Extended v398's deferred-publish pattern to the proofread (arbitrate) review — Tom asked for the
  same treatment reword got. tkResolveArbitrateDebate('approve') and tkSaveArbitrateEdit() both
  used to publish on every single sentence decision; proofread review is per-SENTENCE rather than
  per-entity, so one article with several open debates meant several ~30s round-trips before even
  moving to the next task. Both now look ahead — other open debates in THIS article (open.length-1,
  since `open` still includes the current one at that point), then other tasks still queued behind
  it — and set the same tkDeferredPublish flag wlResolveTasks uses if anything remains, publishing
  for real only on the last decision. Reuses tkFlushDeferredPublish() as-is: tkGoList() and
  closeTaskPanel() already flush it on the way out, so no new wiring needed for leaving the queue
  early — one shared mechanism now covers both review flows.
  Verified by simulation: 2 articles with 3 and 1 open debates respectively (4 decisions total)
  now produce exactly 1 publish instead of 4.
- Found the actual mechanism behind "they keep going through and getting back in line, done but
  not marked as being done" — confirmed in wlApplyTaskToDb's own prior comment: "the task counts
  as applied as long as at least one patch actually landed." A sentence-reword task usually bundles
  several long-sentence fixes into one task. If some patches apply and one doesn't (stale match
  text, drift, a second task queued for the same entity before the first was resolved), the WHOLE
  task still landed as a clean 'approved' — the failed sub-note was computed and then thrown away,
  nothing recorded it. The entity still carries that one over-length sentence, so the next
  Add Task scan finds it again with zero explanation of why an "approved" entity is still eligible.
  Fix: wlApplyTaskToDb now returns partial:true when this happens, and (a) flags the entry via the
  existing review/reviewNote mechanism — visible in Review Mode immediately, including from an
  unattended auto-approve run nobody was watching the status line for — and (b) the status line
  itself now says "N only partially applied — flagged for review" instead of reporting a silent
  full success. Verified with a harness built from the real applyOnePatch/patchTextInSections/etc:
  a task with one matchable and one already-stale patch now applies the one that can, reports the
  one that can't instead of hiding it, and sets entry.review + reviewNote accordingly.
- Approve in the review queue is snappy again. v396 made every approve publish, which for manual
  tap-through meant a full GitHub round-trip (read data.json, merge, commit) per item — Tom
  measured ~30s per tap. Batched now: wlResolveTasks() takes deferPublish, and tkResolveCurrent
  looks ahead BEFORE resolving (the current item is still 'proposed' at that point, so scanning
  from the next index finds what's genuinely still awaiting a decision). Another item waiting ->
  skip the publish, keep moving. Last item in the queue -> publish for real, which covers every
  entry approved along the way, since publishToGitHub() always sends all dirty entries rather than
  just the latest. N approvals now cost 1 round-trip instead of N, landing identical content.
- Leaving the queue early can't strand anything: new tkDeferredPublish flag + tkFlushDeferredPublish(),
  called from BOTH tkGoList() (backing out to the list) and closeTaskPanel() (closing outright).
  Without that pair, walking away mid-queue would leave approved-but-unpublished entries — exactly
  the state that caused the re-queue loop diagnosed in v395/v396. Status line distinguishes the
  three outcomes: published, deferred ("publishing once you finish the queue"), or failed.
  Auto-approve is unaffected — it already resolved a whole batch in one wlResolveTasks() call, so
  it was always one publish per batch, not per item.
- Verified by simulation: 5 sequential approvals produce exactly 1 publish; exiting mid-queue after
  deferred approvals still produces exactly 1 (never 0).
- CORRECTION to v395/v396: I blamed sentence-reword.mjs for proposing patches on link-bearing
  sentences, and said its spec required skipping them. Reading the actual handler, that's wrong —
  it deliberately ATTEMPTS linked sentences (an improvement over an older blanket skip, per its own
  header comment), tells the model exactly which links to copy verbatim, and verifies afterward via
  extractEntryLinks/linksPreserved that every one survived byte-for-byte before proposing anything.
  The bug was on THIS side: patchTextInSections refused any match overlapping an <a> span at all,
  so the CMS discarded every carefully link-preserved rewrite the handler produced, and reported it
  as "text not found". 13 of the 46 proposed patches in the 2026-09-16 workLog were stuck on this.
- Fix: the anchor guard is now precise instead of blanket. A match that CUTS THROUGH a link
  (starts or ends mid-anchor) is still always refused — that could leave a broken half-link. A
  match that WHOLLY CONTAINS one or more links is allowed for a U patch provided every contained
  link appears byte-for-byte in the replacement — the same property the handler already verifies,
  re-checked here at apply time so the CMS never relies on the proposer being honest.
  locateTextInSections got the matching change (cuts-through still refused; containment allowed),
  since if the two disagree the review highlights sentences Approve then refuses.
  Verified against the real workLog: all 13 link-bearing patches now apply, every link intact in
  the result, and a deliberately link-cutting span is still refused.
- Tom asked whether this workflow was supposed to publish automatically. It was — and every review
  flow in the app DOES, except the one he was using. tkResolveImageFinal (image), tkResolveAudio
  (audio), and the arbitrate/sentence-edit screens all call publishToGitHub() the instant you
  approve. wlResolveTasks() — the sentence-reword approve path, including auto-approve — was the
  sole exception: it called saveDb() and told you to Publish manually. On a web host saveDb() is a
  NO-OP (read its body: artifact storage doesn't exist there, so it returns true having stored
  nothing), so an approved reword existed only in browser memory until a manual Publish. That is
  the actual origin of the v395 loop, one level deeper than v395 found it: unpublished rewords left
  data.json still long-sentenced, so the next scan re-queued the same entities, drafted patches
  against the original text, and those patches then failed against a session db already holding the
  new text. v395 made that failure harmless; this makes it not happen.
  Fix: wlResolveTasks() now calls publishToGitHub() after a successful approve, same position in
  the sequence as every other flow (db mutation → publish → workLog save). Approve only; rejecting
  changes no content so there's nothing to publish. Status messages updated accordingly — an
  approve now reports "published to GitHub — live in about a minute" or, if publishing fails, says
  plainly that it was NOT published and the next scan will re-queue those entries.
- The three earlier symptom-level items below (v393-v395) were all downstream of this one gap.
- DIAGNOSED from the actual workLog.json (not guessed from a video this time): the 13 stuck
  'proposed' sentence-reword tasks are not corrupt and their text is not missing. Each entity has
  exactly one 'done' generator task plus one 'proposed' review task, and the two that DID apply
  (St. Lucy, St. Catherine) look identical in every structural respect to the 13 that didn't — so
  it isn't a character-encoding or punctuation-normalization problem. The real mechanism is a
  publish loop: the sentence-reword service drafts patches against the REPO's data.json, but
  approving one only edits the in-session db — nothing reaches data.json until Publish. An entity
  approved-but-not-published therefore still looks un-reworded to the next scan, gets re-queued,
  and comes back with patches keyed to the ORIGINAL sentence that this session's db no longer
  contains, because it was already replaced. Every failing entity is one of the earliest processed
  (Anne & Joachim, Joseph, First Martyrs, Mark, Thomas, Philip, Luke...), i.e. the ones with the
  most chances to have gone round that loop.
  Fix: before calling a U patch failed, applyOnePatch now checks whether the patch's REPLACEMENT
  text is already present in the article. If it is, the work is already done — report success,
  change nothing, and let the task settle as approved instead of jamming at 'proposed' forever.
  Verified against the real workLog.json: the already-reworded case is now recognized, and a fresh
  article carrying the original sentence still applies normally.
- Separately: 13 of the 46 proposed patches have match text containing an <a href="entry:..."> 
  cross-reference link. patchTextInSections refuses those by design (rewriting across an anchor
  span could leave a broken half-link), so they could never have applied — but they were reported
  as "text not found," which sends you hunting for a mismatch that doesn't exist. They now report
  the actual reason. NOTE this is a handler-side bug worth fixing at source: per
  content-generation-workflow-state.md §4 the service is supposed to skip link-bearing paragraphs
  entirely, and it clearly isn't — scripts/services/sentence-reword.mjs needs that filter.
- New "Reset stuck (N)" button in the Task List bar, shown only when tasks are actually sitting at
  in_progress. Puts them all back to queued and saves workLog.json through the same path the review
  screens use. This exists because the automatic orphan reclaim added to scripts/orchestrator.mjs
  only helps if that updated script is deployed to the repo AND a run actually starts — neither is
  any use when you're looking at a screen full of Running rows that won't move and Run has nothing
  queued to pick up. This needs neither. Nothing is lost by resetting: a task stuck at in_progress
  never produced a result, which is what being stuck means.
- Likely root cause of the stuck-in-Running pile itself (not just its cleanup): before v393, the
  app re-ran auto-approve on EVERY poll of a live run, and that re-saved workLog.json to GitHub
  every ~3 seconds even when nothing applied. The orchestrator commits that same file per task.
  Two writers pushing to one file seconds apart is exactly the git race commitWorkLog's single
  pull--rebase retry is meant to absorb, and past that it gives up. A run that loses that race
  partway through leaves every task it had already claimed sitting at in_progress forever — which
  is precisely the 9/15 9:59p pile. v393 stopped the app's half of that collision; this build adds
  the manual cleanup for what the collision already stranded.
- Found the REAL cause of "does a few then gets stuck" this time, from the screen recording itself
  rather than reasoning about it: the status line was visibly alternating between "orchestrator
  running Xs" and a giant repeating "Approved 0 \u00b7 11 could not apply: text not found..." dump
  that named the SAME ~11 entries every time (Sts. Anne & Joachim, St. Joseph, First Martyrs, St.
  Mark, St. Thomas, St. Philip, St. Luke...), and the elapsed-seconds readout was barely moving —
  not frozen, just burning nearly all its time on a retry that could never succeed. Root cause: in
  wlResolveTasks(), a task whose patch fails to apply (wlApplyTaskToDb returns ok:false — its "old
  text" no longer exists in the article, almost always because it was already changed by an
  earlier patch or edit since this task was drafted) was NEVER marked as anything — it just stayed
  'proposed' forever. tkAutoApproveSentenceRewords() runs on every poll of a live Run (v390), so
  the SAME permanently-unfixable tasks got retried every ~3 seconds for the rest of the run,
  every single time re-fetching AND re-saving workLog.json even though NOTHING had changed (the
  save was unconditional, regardless of whether anything actually applied) — racing the
  orchestrator's own frequent commits to that same file for no reason, and burying the one status
  line Tom actually needed under a wall of the same 11 notes over and over.
  Fixed: new tkAutoApproveFailedIds (session-scoped Set) — a task that fails once is excluded from
  every later auto-approve attempt this session, so the retry storm can't recur. wlResolveTasks()
  now also skips saveWorkLog() entirely when nothing actually applied (true for BOTH the auto-
  approve path and a manual single-task Approve that fails) — previously it saved anyway and even
  told Tom the failed task was "merged into this session," which was simply wrong. Verified the
  Set-based skip logic against a standalone simulation (a task that always fails triggers exactly
  one save-skip cycle then never again; one that succeeds saves once and drops out of the
  'proposed' pool on its own) before shipping, not just by reading the code.
- On "all the logs were gone": most likely explanation is pruneCompletedTasks() in orchestrator.mjs
  (added a few versions back) doing exactly what it's built to do — it keeps only the 75 most
  recently-updated FINISHED tasks (done/approved/rejected/error) and permanently drops older ones,
  every single run, with no archive. With this many reword tasks processed across sessions lately,
  it's very plausible that's genuinely over 75 by now. Nothing in this video suggests a full wipe —
  the queued/proposed tasks it shows (St. Martin of Tours, St. Liborius, the 11 stuck ones) are all
  still present and accounted for, which argues against real data loss. If what you saw was
  older/finished history missing under All, that's this pruning; if queued or in-progress items
  themselves vanished, that's a different, more serious problem worth its own look — which was it?
- CORRECTION to v391: that fix's diagnosis was wrong. Tom clarified he never left the app — watched
  it stall in the foreground the whole time, then started recording — which rules out iOS tab
  suspension entirely; tkRefreshOnReturn() (still harmless, left in) was solving a problem that
  wasn't the one in the recording. The REAL bug: bare fetch() has no timeout in browsers, and
  nothing in this codebase's networking ever set one. That was a minor exposure when these calls
  only ever ran once per manual tap; v390 turned loadWorkLog()/saveWorkLog() into something called
  repeatedly, every few seconds, for the length of an entire Run (triggerWorkflow's onPoll,
  tkAutoApproveSentenceRewords riding along on every poll) — so a single stalled connection
  anywhere in that chain (flaky wifi, one slow GitHub response, nothing dramatic) now hangs the
  whole watch loop PERMANENTLY, since `await` on a promise that never settles blocks forever. Fixed
  properly this time: new fetchTimeout() (fetch + AbortController, 15s default) replaces the raw
  fetch() calls inside loadWorkLog(), saveWorkLog() (both its read and its write), and
  triggerWorkflow()'s three (dispatch, run-status poll, tkFetchStepsSummary) — every network call
  on this specific hot path now fails cleanly within a bounded time instead of hanging indefinitely.
  Also added a second, outer time bound around the onPoll call itself (safePoll, 20s) as defense in
  depth, so this loop can't freeze even from some future await added to that chain without its own
  timeout. Verified fetchTimeout itself against a real hung local connection (Node test harness,
  not just reasoning about it) before shipping: a fast response passes through untouched, a
  deliberately non-responding server gets cleanly aborted at exactly the configured timeout.
- Fixed: v390's live Run feedback would get permanently stuck on "Loading…" with a frozen
  elapsed-time readout if the phone was backgrounded (locked, or switched apps) for a while and
  then returned to — reported with a screen recording showing exactly that: an "117s so far"
  status that never moved for the whole clip. Root cause: iOS suspends a backgrounded tab's JS
  wholesale, so triggerWorkflow's watch loop and the loadWorkLog() fetch it was mid-flight on both
  just got abandoned — not slow, not erroring, simply never resumed. The actual GitHub Actions run
  is server-side and unaffected by any of this; only the client-side display was stuck. Rather than
  trying to make a background loop survive something iOS gives a web page no control over, added
  tkRefreshOnReturn(): fires one fresh loadWorkLog() the moment the tab becomes visible again while
  Task Automation is open (visibilitychange), plus a pageshow listener for the back-forward-cache
  restore case visibilitychange can miss on iOS Safari. Coming back to the app is now itself what
  un-sticks the display, rather than depending on whatever was running before you left.
- Task Automation: Run now gives live feedback while a batch is actually processing, instead of
  going quiet until you tap Refresh yourself. Two separate problems, both fixed: (1) triggerWorkflow()
  only ever showed the GitHub Actions job's own step name (Checkout, Install ffmpeg, "Run
  orchestrator"...) — and every task in a batch runs inside that SAME one step, from GitHub's point
  of view, so it never changed no matter how many tasks actually finished; (2) triggerWorkflow()'s
  watch loop only polled for ~60s by default (fine for the quick, fixed-length Resize/Convert
  workflows it was built for), then went silent even though a real orchestrator batch can easily
  run for several minutes — after that, the single loadWorkLog() call right after it returned was
  the only refresh you'd ever get, and anything that finished later needed a manual Refresh tap to
  see. Fixed both: triggerWorkflow() now takes an optional onPoll callback, called on the same ~3s
  cadence it already polls the run's own status at; the Run button passes loadWorkLog itself, so
  the task list's real counts and rows (Running ticking down, items landing in Review/Done) update
  live while the run is in flight, not just once at the very end. And the watch window is no
  longer a flat 60s for this button specifically — budgeted per requested task count (roughly 40s/
  task + 30s startup, capped at 30 minutes) so it keeps watching for as long as the batch could
  plausibly still be running, rather than giving up long before typical batches finish. Resize/
  Convert's own two triggerWorkflow() calls are untouched — still the ~60s default, no onPoll,
  since those really do finish in seconds and don't need either change.
- scripts/orchestrator.mjs: Running tab now shows the whole batch you asked for and counts down
  as each task finishes, instead of only ever showing whichever single task happens to be
  executing at that instant. Previously a task flipped to in_progress one at a time, right before
  its own turn — so "Run 10" only ever showed 1 in Running, never 10. Now the whole batch is
  claimed (flipped to in_progress) and committed in ONE shot before the loop starts processing
  any of them; the loop itself still runs strictly serially, exactly as before — this only changes
  WHEN each task's in_progress status becomes visible, not how the work is scheduled. If a task
  defers partway through (rate limit/budget), every task after it that hasn't been reached yet is
  un-claimed back to queued rather than sitting stuck at in_progress. A task whose type has no
  registered handler still always errors immediately, deferred or not, same as before. index.html
  itself needed no changes for this — Queued/Running already just filter on live task status (see
  tkStatusFiltered()); fixed a stale comment nearby claiming Queued includes in_progress, which
  hasn't been true since Queued and Running became separate chips.
- Fixed: the whole app was stuck on "Loading timeline…" forever — my own bug, introduced when the
  type-filter popup (#tkTypeModal) was added. Its markup was placed at the very end of the body,
  after the script's own closing tag, following #reportModal's lead. But #tkTypeModal's JS wiring
  (document.getElementById('tkTypeModalClose').addEventListener(...) etc.) runs early in the
  script, near tkRows() — long before the browser had parsed that far-down markup into the DOM.
  getElementById returned null, .addEventListener on null threw, and that uncaught error aborted
  the rest of the script's top-level execution, including everything below it that fetches
  data.json and replaces the loading placeholder — so NOTHING after that point ever ran, not just
  Task Automation. Fixed by moving #tkTypeModal's markup up next to #mgmtExitModal, before the
  script tag, so it already exists in the DOM by the time its listeners attach. (#reportModal and
  #disclaimerGate sit in the same after-the-script spot and their own wiring has the identical
  problem, but that wiring runs at the very end of the script, after everything else — not
  touched here, since it isn't what broke the timeline and wasn't part of this ask.)
- Task Automation: new "Auto-approve split sentences" checkbox on Task List, directly under
  Refresh/Run (Tom's ask — the choice belongs right where a run is started, not in a settings
  screen). Remembered on this device (localStorage tk-auto-approve-sentence-reword). When checked,
  any task that reaches status 'proposed' with type 'sentence-reword' gets resolved the moment the
  app learns about it — reusing wlResolveTasks() exactly as tapping Approve on that one item
  already did, same patch application via wlApplyTaskToDb/applyOnePatch, same actual outcome
  (task flips to 'approved', workLog.json saves to GitHub right away, the content change itself
  still waits for an explicit Publish same as manual approval always has — this skips the Review
  tap-through, not the publish step). New tkAutoApproveSentenceRewords(), called from the end of
  loadWorkLog() itself rather than only from the Run button's own click handler, so it also
  catches proposals already sitting there from an earlier or someone-else's run, not just ones
  from a run started in this exact session. Deliberately scoped to 'sentence-reword' only, by
  type, regardless of what Run's own service dropdown has selected — image-generate/finalize
  (picking a candidate) and arbitrate (an actual editorial debate) still always need a real look
  and are never auto-resolved by this checkbox.
- Task Automation: Task List now has a type filter alongside the existing All/Queued/Running/
  Review status chips. A pill at the right edge of the count row ("All types" at rest, the
  service name if exactly one is picked, or "N types") opens a popup listing every service
  registered in TK_SERVICES with a live count next to each — scoped to whichever status chip is
  currently active, so switching to Queued and reopening the popup shows queued-only counts, not
  the grand total. Any combination can be checked and Applied; it narrows the list ON TOP OF the
  status chip, not instead of it. New tkTypeFilter (a Set of type ids; empty = no restriction),
  tkStatusFiltered() split out of the old inline filter in tkRows() so the popup's own counts
  (tkTypeCounts()) stay independent of which types are currently checked — otherwise checking one
  type would zero out every other type's count in the same popup — tkTypeFilterIds() (TK_SERVICES'
  order first, then any stray task type not in TK_SERVICES), and the #tkTypeModal popup itself
  (new markup at body level, same reasoning #reportModal/#disclaimerGate already use: .taskPanel
  clips overflow, so a centered modal can't live inside it).
- scripts/orchestrator.mjs: workLog.json no longer grows without bound. Every run — including a
  no-op run that finds nothing queued — now prunes finished tasks (done/rejected/error only; NOT
  approved, NOT awaiting_review, both of which still need a human look) down to the 75 most-
  recently-updated, permanently deleting the rest with no archive (MAX_COMPLETED_KEPT,
  pruneCompletedTasks()). Also hand-applied this once to the live workLog.json itself (422 tasks
  \u2192 244) since the file had grown to ~1MB and was intermittently failing to load in-app with
  a JSON parse / "Unexpected EOF" error — almost certainly a fetch getting cut off mid-download on
  a mobile connection, which gets less likely to keep happening now that the file stays smaller.
- Fixed: opening ANY sentence-reword item in Review showed a blank, stuck panel — reported right
  after v384 shipped, but the bug itself predates that build and is unrelated to it (confirmed by
  diffing v384 against v383 — this line was already broken in v383). tkRenderSentenceRewordReview()
  referenced a variable named `preview` that was never declared anywhere in the function — it
  should have called tkPreviewSentencePatches(sections, patches) first and used that result, the
  way tkPreviewSentencePatches's own doc comment describes, but that call was missing entirely.
  The very first line of the function threw a ReferenceError, before the article ever got built,
  which is why the screen stayed blank rather than showing a broken article — nothing ever reached
  scroll.innerHTML. Likely shipped silently whenever tkRenderSentenceRewordReview and
  tkPreviewSentencePatches were first split into two functions and never actually exercised until
  today's batch of sentence-reword tasks got reviewed for the first time since. One-line fix: add
  the missing `const preview = tkPreviewSentencePatches(sections, patches);`.
- Approve lock bar's single "Record audio" checkbox is now a "Next step" dropdown (None / Record
  audio narration / Proofread article / Generate images, excluding whichever type is being
  approved), offered in the same two cases as before (a sentence-reword fix, or a task that just
  created a new entry with no audio yet). The choice is remembered per SOURCE task type
  (localStorage tk-next-step-choices, keyed by t.type) so the next time that same type comes up
  for Approve, the dropdown defaults to whatever was picked last time — e.g. picking "Proofread
  article" after a sentence-reword makes that the default for future sentence-reword approvals,
  not just "Record audio narration" forever. New TK_NEXT_STEP_CANDIDATES /
  tkLoadNextStepChoices() / tkSaveNextStepChoice() / tkQueueNextStepForEntity() (renamed and
  generalized from the old single-purpose tkQueueAudioForEntity()); tkResolveCurrent() now reads
  #tkOptNextStep's value instead of #tkOptAudio's checked state. Untouched: the per-sentence
  Arbitrate debate screen's own separate "Record audio" checkbox (tkArbAudioChk) — a different
  review flow this ask didn't touch.
- Not a code fix, a diagnosis: the "Record audio" batch picker jumping from year 65 straight to
  935 wasn't a sort bug — audioGeneratePool() already excludes any entry with an over-40-word
  sentence (entryHasLongSentence), and St. Simon the Zealot's article has five: 47, 56, 62, 63, and
  76 words. It's never been through a sentence-reword pass. The picker is correctly skipping to the
  next entry that's actually ready to record; the real fix is rewording Simon first.
- Fixed the floating audio-control pill (.audioBottomBar, z-index:151 — deliberately raised above
  the article/About panel a while back) rendering on top of the Task Automation panel, which sat
  at z-index:145. Task Automation is a full-screen, focused admin view; nothing should float over
  it. Bumped .taskPanel to 155 so it correctly hides the audio bar behind it instead.
- Fixed the actual root cause behind "couldn't find this exact wording" discussed a few versions
  back: this file's general-purpose stripHtml() replaces every tag with a SPACE, while the backend
  (arbitrate.mjs) removes <a>/<b>/<i>/<u> tags outright before the proposer ever reads the article
  — so a debated phrase touching a cross-reference link came out with an extra space here that the
  AI's own before/after text never had, breaking an otherwise word-for-word-correct match.
  New tkStripInlineTagsTracked() removes those same four tags the same way the backend does, while
  recording which raw-HTML index every kept plain-text character came from — that position map is
  what makes the rest of this possible. tkFindDebateSpan and tkRenderArbitrateArticle both switched
  to it (so display/highlighting and finding can never drift apart from each other), and
  tkApplyDebateText's article branch now splices into the real raw HTML using that same map
  instead of matching raw text directly.
- Tom's own proposed rule for the actual apply step, now built: any <a href="entry:...">LINKTEXT
  </a> inside the exact span being replaced gets re-wrapped around that same text in the new
  wording IF LINKTEXT survives verbatim in the proposed after-text; if the edit changed the linked
  words themselves, the link is simply allowed to go. Verified against the real St. Jude/James the
  Less example from his screenshot before shipping, not just reasoned through.
- The nav row (Prev/pills/Next) is now just as draggable as the thin grip bar for resizing the
  footer — Tom's ask, since the grip alone is a small target. Caught my own bug before shipping:
  my first pass tried to attach the drag listener directly to the nav row, but that row gets torn
  down and rebuilt on every render (it's part of #tkLockBar's own innerHTML), so the listener
  would've silently stopped working the moment a debate changed. Delegated through #tkLockBar
  itself instead, which stays stable across renders even though its contents don't — same fix
  shape as the swipe-navigation exclusion a few versions back. A touch starting on an actual
  button (the arrows, the proposer pill's details toggle) still isn't captured as a drag, same
  guard the grip itself already used.
- Two new public-facing features, neither gated behind Owner Tools — both for every visitor:
  - One-time disclaimer gate on first visit (localStorage-persisted, never shown again once
    dismissed): explains the site is under active review and points to "Report an issue."
  - "Report an issue" button at the end of every article (both the saint/event renderer and the
    Info/explainer-page renderer) opens an in-app form — message + optional reply email — that
    sends straight to Tom via Web3Forms, a form-to-email relay for static sites with no backend.
    No mailto:, no leaving the app. Requires a real Web3Forms access key in WEB3FORMS_KEY (still
    a placeholder — sign up free at web3forms.com, no password needed, and send the key over to
    have it baked in) before submissions will actually deliver; the button and form work and fail
    gracefully with a clear message either way.
- The version number in the header (visible next to "Timeline" in the title) was showing to every
  visitor, not just Tom — a plain developer detail with no reason to be public. Now hidden behind
  the same Owner Tools unlock as everything else in that group (updateManageVisibility), so it
  only ever shows on his own device once he's actually unlocked it.
- The "couldn't find this exact wording" warning only ever covered 'article'-kind debates — a
  Quick Facts or Quoted Sources debate whose text couldn't be located had no proactive warning at
  all, so pressing Approve just failed with an easy-to-miss message and nothing visibly happened.
  New tkDebateTextFound() unifies the check across all three kinds (facts/quotes checked the same
  way tkApplyDebateText itself will, before Approve is ever pressed) — the same warning box and
  auto-opened details panel article debates already get now cover facts/quotes debates too.
- Fixed the Details panel closing itself whenever the Proposed/Original pill was tapped. That
  pill fires through the same shared handler as tapping a highlighted sentence/card to jump focus
  to a different debate, which is meant to close a stale details panel — but the handler didn't
  distinguish "moved to a different debate" from "toggled the one already showing," so it closed
  the panel unconditionally either way. Now only resets it on an actual focus change.
- Removed swipe-down-to-close on the review view entirely. It only ever required being scrolled
  to the top when the drag started, which sounds narrow but wasn't in practice — starting a
  perfectly ordinary scroll from scrollTop 0, or just overshooting slightly while scrolling back
  up, kept closing the whole review out from under Tom. Horizontal swipe-between-tasks is
  unaffected. The X button in the header is the only way to close a review now.
- Likely root cause for "couldn't find this exact wording" firing intermittently: curly/smart
  quotes in the article's own typography vs. straight quotes in a model-generated `before` string
  (or vice versa) — an otherwise word-for-word-correct match failing over a single typographic
  character. tkNthIndexOf (the one function behind every before/after match — display AND the
  actual Approve/apply step) now normalizes curly quotes/apostrophes to straight ones on both
  sides before searching. Same-length substitution, so the index it returns still correctly
  locates the phrase in the real, unnormalized text. Doesn't touch the case where the article's
  own wording has genuinely changed since a task ran — that's a real "not found," still reported
  the same way.
- Fixed a real coordinate-drift bug in tkRenderArbitrateArticle explaining "sometimes bolds,
  sometimes doesn't": paragraph offsets were tracked by assuming every paragraph gap in the
  article is exactly two characters (offset += para.length + 2), while tkFindDebateSpan locates
  a debate's text by searching the same section's plain text directly. Any paragraph separated by
  something other than exactly "\n\n" silently pushed every offset after it out of sync with
  where the debate's span actually was, so the wrong sentence (or none) got the substitution —
  with the Proposed/Original pill still claiming to toggle something. Now locates each paragraph's
  true position directly in the same plain text tkFindDebateSpan searches (indexOf, not an
  assumed fixed width), so both stay in the same coordinate system by construction.
- This does not rule out a separate, backend-side possibility Tom raised: a proposal whose
  "after" text never actually differs from "before," which would show nothing to bold no matter
  how correctly this renders. The Details panel (tap the proposer's pill) shows Original/Proposed
  as plain text with no highlighting logic involved — worth checking there first if this recurs,
  since it tells the two cases apart.
- Fixed the real bug behind what looked like two separate reports (St. Clement I, then St. John
  the Apostle): an 'article' debate whose before-text can no longer be found verbatim in the
  section it names — the article moved since the task ran, or the model's own quoting drifted —
  used to fail completely silently. No highlight anywhere, no bold, the Proposed/Original toggle
  changing nothing, with zero indication anything was wrong. Now detected explicitly
  (tkFindDebateSpan already existed to locate the span; just needed its null case actually
  handled instead of just quietly rendering plain text) — shows a clear warning and auto-opens
  the Section/Original/Proposed details panel the very first time a broken debate is reached
  (still closeable, and won't re-force itself open if closed again on the same debate).
- Removed the standalone "Next →" line under Record audio entirely (added last version, now
  gone per Tom's follow-up) — the top-right arrow is the only Next control again.
- The proposer's own pill in the nav row (e.g. "OpenAI ✓") is now a tappable disclosure toggle:
  reveals a panel spelling out Section, sentence number, Original, and Proposed in plain text —
  the fallback for exactly the case Tom hit where the inline bolded diff shows nothing useful
  (the exact phrase couldn't be located in the current article, or a facts/quotes debate with a
  reasoning line that doesn't make the actual change obvious on its own). Resets closed whenever
  a different debate becomes current, however that happens (Prev/Next, or tapping a sentence/card
  elsewhere) — always describing whichever debate is actually on screen, never a stale one.
- Tightened the space between the grab bar and the nav row below it (8px top padding, was 14px).
- Found the actual source of the thin line under the resize grip: .tkArbLock never overrode the
  base .tkLockBar's own border-top, so that 1px grey line was rendering right at the seam between
  the grip and the footer beneath it the whole time. Explicitly turned it off for .tkArbLock.
- Grab bar itself: wider (60px, was 40px), thicker (6px, was 4px), and gold instead of grey.
- Arbitrate Review nav row: added a "1 of 3"-style debate counter in the gap between the Claude
  pill and the proposer/arbiter group (space-between naturally centers it with three children).
- Record audio and Next now share one row instead of stacking on two lines — the standalone
  "Next →" line is gone, folded into the end of the same line as the checkbox.
- Fixed two tangled issues Tom flagged from a screenshot: the generic "N of M · swipe left/right"
  hint every review screen gets is now suppressed specifically for Arbitrate Review — it was
  counting position across ALL queued review tasks (unrelated to this debate) and, sitting right
  after a Quick Facts card, looked like it was explaining that card's change when it wasn't. And
  it wasn't, because that was the real bug: Quick Facts/Quoted Sources debate cards never actually
  showed their before/after diff at all, just a bare label — they now get the same word-bolded
  diff treatment the article's sentences already have, toggleable the same way.
- Fixed swipe-to-close/swipe-between-tasks firing while interacting with the footer, most
  noticeably while trying to select text or move the cursor in the Arbitrate Review Edit box. The
  gesture listener was bound across the whole review view including the footer; it now ignores
  any touch that starts inside #tkLockBar entirely. Plain taps on the footer's own buttons/
  checkbox were never affected by this bug either way (no drag, no false-triggered swipe) and
  aren't affected by the fix.
- Arbitrate Review: tkArbitrateModelLabel now returns company names — "OpenAI" (was "Luna"),
  "Google" (was "Gemini") — everywhere it's used (the nav row's pills, the reasoning line's pill,
  the comment line's pill). One function, so this was the only edit needed. Left "Claude" as-is —
  it's naming the article's original author there, not standing in for "Anthropic" the way the
  other two now stand in for their companies, and didn't seem like the same kind of label. Say
  the word if that should change too.
- Arbitrate Review, third refinement pass:
  - Prev/Next arrows: bigger (46px, was 38px) and always full gold — the disabled attribute still
    blocks the tap at either end, it just no longer dims.
  - Proposed/Original toggle pill: white text now (was navy), same gold background either way.
  - Footer restructured into three regions so scrolling the reasoning/comment text never carries
    the nav row or the checkbox/buttons away with it: .tkArbNavSticky (Prev/pills/Next) and
    .tkArbBottomSticky (Record audio + buttons) are fixed in place via flex, only
    .tkArbScrollMid between them scrolls. .tkLockBar.tkArbLock itself is now a flex column with
    no padding of its own — the three regions each carry their own instead.
  - Added a plain-text "Next →" link right after the Record audio checkbox, doing the same thing
    as the top-right arrow — reachable without reaching back up to the nav row.
  - Resize grip: no more distinct strip color or border — it's the same tan as the footer beneath
    it now, so only the short grey bar itself reads as "drag here."
  - The word-level diff is now bolded (tkWordDiffBold: trims the longest common leading/trailing
    word-runs between before/after, bolding only what's actually different) — everything else in
    the sentence, before and after the change, stays normal weight. Replaces the flat pale-yellow/
    grey highlighting removed last version with something that still shows exactly what changed.
  - Removed the section-name line from the debate detail (redundant with the glow bar showing
    which sentence is under discussion). Added a proposer pill next to the reasoning line, same
    treatment the arbiter's pill already had next to their comment.
  - Edit box: now a flexible textarea filling whatever space the resizable footer gives it (drag
    the grip for more room to type) instead of a fixed small height, at the same 17px story-
    matching font. Prefills with whichever version is currently showing — tap Proposed, then Edit,
    edits the fix in place rather than starting over from Claude's original (tkDebateShownText,
    non-mutating sibling of the existing tkApplyDebateText).
- Settings: removed the redundant hamburger-menu Task : Automation row (a bottom-bar entry point
  already exists) and its now-dead click listener.
- Arbitrate Review, second refinement pass:
  - The pale-yellow/grey paragraph highlighting is gone entirely — replaced by a fixed, glowing
    gold bar flush with the true left edge of the screen (tkDebateGlowBar/tkUpdateDebateGlowBar),
    spanning the full height of whichever sentence or card is current, clamped to the visible
    scroll area and hidden once it scrolls out of view. Recalculated on every render, on scroll,
    and continuously while the new resize grip (below) is being dragged.
  - Proposed/Original toggle pill: same gold color for both states now, distinguished only by
    the word.
  - Header: the saint's name is now black, smaller (19px, was matching the year's 28px), and
    ellipsis-truncates rather than wrapping if it's ever too long for one line; top padding
    tightened, scoped to Arbitrate Review only (.tkArbSticky) so sentence-reword's own sticky
    header, which shares the base class, is unaffected.
  - The footer pane is now resizable: a thin drag handle (#tkResizeGrip) between the article and
    the footer lets the boundary move up/down, clamped so neither pane can be crushed to nothing,
    with the chosen height persisted (localStorage) so it stays put across sessions. The footer
    itself now scrolls its own content once it's taller than the height set. Scoped entirely to
    Arbitrate Review (the grip only activates, and the lock bar only gets a fixed height/scroll,
    when that screen is showing) — every other review screen's auto-height footer is unchanged.
  - Removed the "Replaces the recording this change invalidates" note under the Record audio
    checkbox.
- Settings menu: removed the Task : Automation row — Tom has a separate way in (the bottom-bar
  entry point already promoted for this in an earlier version), so it was a redundant second path.
- Arbitrate Review, full redesign pass based on real usage:
  - Header: year and name share one line at matching size (both use .tkRvYearBig); the small
    "N debates open / tap to preview" note line is gone entirely.
  - A Proposed/Original pill now sits top-right of the header — pale yellow for Proposed (the
    default), plain grey for Original — doubling as a toggle for whichever debate is current
    (shares the existing tap handling highlighted sentences and side cards already used).
  - The view now auto-scrolls to the current debate's sentence on open, on Prev/Next, and on any
    tap that changes which debate is current (tkScrollToCurrentDebate) — no more hunting through
    a long article to find what's being discussed.
  - Story text bumped from 14px to 17px, scoped to this screen only (.tkArbSections .tkPara)
    so sentence-reword's own review, which shares the base .tkPara/.tkSentSections classes, is
    unaffected.
  - Prev/Next are gold circles with white arrows; the Claude/proposer/arbiter pills sit directly
    between them (no "vs", no "Debate N of M" text) — Claude alone on the left, the proposer
    (checkmark — it always won arbitration by construction) and the arbiter grouped tight on the
    right, since the arbiter's ruling always sides with whichever proposal is shown here. All
    three pills are the same dark-navy/white styling now — no more gold "winner" highlight, since
    the position and checkmark already say who won.
  - Below that: the section name alone (no sentence number — the highlighted sentence above
    already shows which one), then the reasoning by itself (the old struck-through before/→after
    text block is gone — illegible per Tom, and redundant with the article's own highlighting),
    then, only if the arbiter left one, a pill with their name and their comment. All three lines
    read at the story's own size/color/font now, not the smaller grey metadata treatment other
    review screens use.
  - The whole footer got a warmer, higher-contrast background (#E4E1D2) instead of the barely-
    different-from-white default, applied/cleared via a class so it never leaks into other
    screens' footers.
  - Severity/category and the source citation are no longer shown in this footer — simplification
    per this pass; easy to reintroduce if they're missed in practice.
- Task List: swipe left on a row to reveal a red Delete button, standard iOS list pattern (tap
  elsewhere, or the row itself, to dismiss without deleting). One row open at a time; deleting
  removes the task from workLog.json entirely (a real cancel for a queued task, just clutter
  removal for anything finished) with no confirmation dialog \u2014 the swipe-then-tap already is
  the confirmation. New tkDeleteTask()/tkCloseSwipedRow(), touch handlers on #tkList mirroring
  the axis-lock pattern the review view's own swipe already used, and .tkRowWrap/.tkRowDeleteBtn
  CSS. Also fixed a real bug this surfaced in saveWorkLog(): its merge-on-conflict logic could
  only overlay a touched id's content onto the remote copy, never remove one, so a deleted task
  would silently reappear if a remote merge happened to trigger (e.g. an orchestrator commit
  landing in between) \u2014 saveWorkLog now takes an optional third deletedIds argument, stripped
  from the merged result explicitly. Every existing call site is unaffected (all pass exactly two
  arguments; the new one defaults to empty).
- Removed the retired standalone proofread service's now-dead code, rather than leaving it dormant
  as v362 did: proofreadPool(), its tkBatchPool() dispatch line, the Proofread Review title case,
  isProofreadReview, its render-body branch, its lock-bar branch, and tkResolveProofread() are all
  gone. Also caught a leftover TK_BATCH_OVERWRITE_LABEL['proofread'] entry v362's cleanup missed.
  scripts/services/proofread.mjs is deleted from the repo entirely (separate file, not shown in
  this diff); scripts/services/proofreader-skill.md is renamed to arbitrate-factcheck-skill.md
  and its header rewritten, since arbitrate.mjs still reads it as the shared base fact-check
  methodology for whichever model is proposing — nothing about its content changed otherwise.
- Collapsed Add Task's Proofread/Arbitrate split back into one option: "Proofread articles" now
  queues an 'arbitrate' task directly \u2014 the full OpenAI/Gemini debate always runs, nothing
  separate to pick. The plain single-model 'proofread' task type, its pool function, and its
  review screen are unchanged in the code but no longer reachable from Add Task (no dropdown
  option creates one anymore) \u2014 left in place rather than ripped out, since nothing depends on
  removing them and there's no behavior difference either way.
- Arbitrate Review screen, for the new "arbitrate" service (scripts/services/arbitrate.mjs,
  separate files, not shown in this diff). Whole article rendered with any debated sentence
  highlighted pale yellow (tkDebateSent) showing the arbitrated revision by default; tapping it
  (or a Quick Facts/Quoted Sources debate card, rendered separately since those aren't running
  prose to highlight within) previews the original in grey and focuses that debate in the sticky
  footer. Footer: Prev/Next through open debates, "Claude vs {proposer} \u2713" model badges with
  "{arbiter} ruled" credit (tkArbitrateModelLabel), the concern and any arbitrator comment, and
  Approve (applies the fix, purges stale audio, publishes, optional "Record audio" checkbox
  defaulted checked \u2014 queues via the existing tkQueueQuickTask) / Override (keeps Claude's
  original, no content change) / Edit (plain textarea, saved verbatim, no text-matching \u2014
  works even if the proposal's exact wording can no longer be found). A task finishes at 'done'
  once every debate on it is resolved, same as every other review screen. Added to the Add Task
  service dropdown and its own batch pool (arbitratePool(), same entry.qc.proofread signal
  proofreadPool() already reads, since both services write that same field).
- New service: proofread. Sends an entity's article (sections, quotes, Quick Facts) to OpenAI
  for a factual/theological/editorial QC pass — see scripts/services/proofread.mjs and
  proofreader-skill.md (new files, not shown in this diff). Added to the Add Task service
  dropdown (TK_SERVICES), its own batch pool (proofreadPool(), keyed off entry.qc.proofread
  rather than task history), a Proofread Review screen (numbered findings, reusing existing
  tkRvName/tkRvMeta/tkRvHead/tkNote styling — no new CSS needed), and a plain "Mark reviewed"
  lock-bar action (tkResolveProofread) since there's nothing to accept/reject, only to
  acknowledge. A clean PASS never reaches this screen at all — it finishes straight at 'done',
  same as sentence-reword's "nothing found" case; only a task with an actual finding opens for
  review. Needs the corresponding orchestrator.mjs registration (separate file) to actually run.
- Add Task's Start year/feast field only updated tkBatchStartIdx on 'change', which fires on
  blur — typing a year (e.g. 420) and tapping Add Task without first tapping away left the field
  showing 420 while the batch was silently still queuing from "earliest eligible" (year/feast
  0). Now also bound to 'input', so the position updates live as you type and no blur is needed.
  The old inline anonymous change handler is now the named tkApplyBatchStartValue(), bound to
  both events.
- Review Mode: new Generate Images / Record Audio quick-queue buttons on the article view, next
  to (independent of) the existing Approve/Delete bar — shown whenever Review Mode + Manage are
  unlocked for any entry with article text, not just one awaiting approval. One tap queues a
  task straight into workLog.json the same way the Task Automation panel's batch Add Task does,
  without leaving the article. Each button disables itself, with a title tooltip explaining why,
  when that entity already has a pending task of that type; Record Audio also disables when no
  Voice ID is set or the entry still has an unresolved 40+ word sentence (same gate
  audioGeneratePool() uses). New tkQueueQuickTask().

v358 CHANGES (unchanged from the version this build started from):
- A recorded-audio task that lands on "done" instead of the proper awaiting_review (most likely
  cause: an older, pre-review-gate audio-generate.mjs is what's actually deployed — see chat)
  used to open into a dead end: the article text with no audio player anywhere, no way to hear
  the recording without leaving the app for the live site. That fallback review branch now shows
  a player whenever the entry actually has audio, regardless of why the task didn't go through
  the normal review path — a straightforward defensive fix, independent of the root cause.

v357 CHANGES (unchanged from the version this build started from):
- Root-caused a real confusion: watching the orchestrator run live on GitHub showed it processing
  St. Hildegard when the Task List appeared to show St. Jerome "first." Traced to two unrelated
  orderings colliding — the orchestrator processes queued tasks strictly by array position
  (whatever order they physically sit in workLog.tasks), while the Task List sorts by date,
  newest first. Retrying a failed task flips its status back to queued in place without moving
  it, so an old task retried minutes ago still runs before one queued fresh yesterday — with no
  visual signal that these two orders could ever diverge.
- Queued and Running split into separate filter chips — in_progress tasks used to be invisible,
  lumped into the same "Queued" bucket as ones that hadn't started.
- The Queued view no longer sorts by date at all — it now shows true array/processing order, so
  "top of Queued" actually means "runs next," matching what the orchestrator will really do
  instead of what looked most recently added.
- New "Up next" line above the task list, driven by the current Run count/service selection —
  shows exactly which entities a Run right now would process, in real order, before you even
  press the button. New tkUpdateUpNext(), refreshed on every list render and on every count/
  service change.
- scripts/orchestrator.mjs (this file unchanged this version — logged here since the changelog is
  the unified record) and orchestrator.yml: workLog.json now commits twice per task — once the
  moment it flips to in_progress (before the handler even runs), once after its outcome is known
  — instead of once at the very end of the whole run. This is what makes any of the above
  meaningful on a live run: previously nothing in workLog.json changed until the entire batch
  finished, so refreshing mid-run showed nothing different no matter how good the UI got. New
  commitWorkLog() in orchestrator.mjs, mirroring commitFiles()' own git safety pattern but
  best-effort rather than fatal — a failed push here costs one visibility update, not the task's
  actual result, and orchestrator.yml's trailing commit step remains the final safety net.
  Traded-off cost, flagged plainly: meaningfully more git commits per run (up to 2\u00d7 the task
  count, on top of whatever content commits already happen) — worth it for a real run, but not
  free.

v356 CHANGES (unchanged from the version this build started from):
- triggerWorkflow() now shows live step-by-step status while a run is in progress — Checkout,
  Install ffmpeg, Run orchestrator, etc., each with its own \u2713/\u2717/\u23f3/\u00b7. This is
  genuinely real: GitHub's Jobs API returns live per-step status while a run is still going. Full
  log TEXT is NOT available the same way — confirmed via GitHub's own API docs and a long-standing
  community-reported issue that the logs endpoint 404s for the entire duration a job is running —
  so that's deliberately not attempted here; this shows structure (which step, what state), not
  console output. New tkFetchStepsSummary()/tkStepIcon(), tested against every real step state
  before shipping. Applies to every workflow this app triggers, not just the orchestrator, since
  triggerWorkflow() is shared by all of them.

v355 CHANGES (unchanged from the version this build started from):
- Fixed the floating system transport control (iOS's Now Playing widget) persisting over the
  Approve/Reject buttons after leaving an audio review. It tracks the <audio> element itself, not
  this app's view state — once it's played, replacing the element's HTML or navigating away
  doesn't make the OS drop it; only explicitly pausing, clearing src, and calling load() actually
  releases it. New tkStopAudioPlayer(), called before any review re-render and on every way out
  of one (tkGoList, closeTaskPanel).

v354 CHANGES (unchanged from the version this build started from):
- scripts/services/sentence-reword.mjs (this file unchanged this version — logged here since the
  changelog is the unified record): GPT-5.6 Luna's reasoning.effort dropped from 'low' to 'none'.
  A real failure on St. Francis of Assisi showed only 194 output characters against a full
  2000-token budget — far too little visible text to exhaust a budget that size on its own,
  meaning reasoning tokens (sharing the same budget) were eating most of it even at 'low'. 'none'
  removes that variable entirely rather than guessing at a still-nonzero effort level. Verified
  the request now actually sends reasoning.effort: 'none' before shipping.

v353 CHANGES (unchanged from the version this build started from):
- Sentence-reword can now run on GPT-5.6 Luna (OpenAI) instead of Claude, chosen per batch —
  scripts/services/sentence-reword.mjs (this file unchanged this version — logged here since the
  changelog is the unified record) refactored its single Claude-only call into a provider
  abstraction (new PROVIDERS map: Anthropic Messages API + OpenAI's current Responses API), with
  one shared retry/token-escalation loop neither provider needs to know about. Luna's own
  reasoning.effort is set explicitly to 'low' rather than left at its 'medium' default — it's a
  reasoning model whose reasoning tokens share the same output budget as the visible answer, and
  a mechanical rewording task has no real use for deep reasoning; leaving it at default risked
  rediscovering the exact max_tokens exhaustion just found and fixed on the Claude side, for a
  different reason. Requires a new OPENAI_API_KEY secret (orchestrator.yml now passes it through)
  — distinct from IMAGEGEN_API_KEY, matching content-pipeline-vision.md's own established naming
  (IMAGEGEN_API_KEY for images, OPENAI_API_KEY for text). Verified against both providers with
  mocked responses before shipping — correct endpoint, correct model, correct reasoning settings,
  both producing patches correctly.
- New Model picker on Add Task, shown only for "Reword long sentences" — remembered across
  sessions (joins the existing persisted Add Task fields). The provider that actually produced a
  given batch of fixes now shows in that review's own header, so two batches run on different
  models stay identifiable while comparing results.
- Fixed a latent gap found while wiring this: this app has no generic `.hidden{display:none}`
  rule — every hidden-toggleable element needs its own explicit selector — and the Overwrite
  checkbox row's hidden state never had one. Never surfaced before now since every batch type
  built so far has overwrite enabled, so it was never actually exercised in the hidden direction.
  Fixed alongside the new Model row's own selector.

v352 CHANGES (unchanged from the version this build started from):
- scripts/services/sentence-reword.mjs (unchanged this version — logged here since the changelog
  is the unified record): a max_tokens failure only ever recorded THAT it happened, never what
  Claude was actually generating when it got cut off — v351's budget escalation fixed the wasted-
  retry symptom but left the underlying "why does a ~150-word task ever need 700+ tokens" an open
  question. Now captures the actual content: a new looksRepetitive() heuristic flags the classic
  LLM degenerate-repetition failure (the same chunk of text repeating), and the error message
  includes the last 200 characters of what was actually generated, so the next real occurrence is
  visible instead of guessed at. Verified against a simulated repetition loop — correctly flagged,
  and the captured tail visibly shows the repeating phrase.

v351 CHANGES (unchanged from the version this build started from):
- Fixed the actual cause of St. Cyprian's 3 failures, now that the error-surfacing fix from
  v349 made it possible to see it at all: every one was stop_reason max_tokens, meaning the
  700-token budget was too small for that particular rewording, and all 3 retries used the exact
  same budget — a deterministic failure retried three times with zero chance of a different
  result, each one a real, billed generation. scripts/services/sentence-reword.mjs (unchanged
  this version — logged here since the changelog is the unified record) now escalates the budget
  per attempt (700 \u2192 1200 \u2192 2000, new TOKEN_BUDGETS) instead of repeating it. Verified
  against a mock where a 700-token budget truncates and a 1200-token retry succeeds — confirms
  the fix actually resolves this failure mode rather than just describing it better.

v350 CHANGES (unchanged from the version this build started from):
- Sentence-reword no longer blanket-skips an entire paragraph just because it contains a
  cross-reference link (scripts/services/sentence-reword.mjs, this file unchanged this version —
  logged here since the changelog is the unified record). That old rule gave up on every long
  sentence in a linked paragraph even when the link and the long sentence were entirely different
  sentences. Now: a sentence containing a link is still attempted, with the exact link(s) it must
  preserve spelled out in the prompt (buildPrompt's new links parameter); the reply is checked
  afterward (new extractEntryLinks/linksPreserved) to confirm every link survived character for
  character before the fix is accepted. If even one didn't, the sentence is left untouched — same
  outcome the old skip gave, just reached after actually trying instead of never attempting it.
  Tracked tags (hasBalancedTags) now include <a>, so a split that tears an anchor tag in half is
  still caught the same fail-safe way as before. Renamed result field skippedEntryLink →
  linkNotPreserved to match what it now actually measures; review note wording updated to match.
  Verified against a mocked run with one link preserved correctly, one dropped, and one plain
  sentence before shipping — 2 of 3 recovered instead of the old blanket 1 of 3.

v349 CHANGES (unchanged from the version this build started from):
- Fixed a real gap in scripts/services/sentence-reword.mjs (this file itself unchanged this
  version — logged here since the changelog is the unified record): a failed reword call was
  counted but its actual error message was thrown away, leaving "a repeated API error" as the
  only thing visible anywhere — not even in the Action's own run log. Now logs every failure via
  console.error and keeps the first 3 actual messages (apiErrorSamples), shown directly in the
  review screen's own note instead of a bare count.
- Added a 400ms gap between consecutive sentence-reword API calls (not just the existing retry
  backoff within one sentence's own attempts) — a likely cause of a high failure rate on an
  article with many long sentences: calls fired back-to-back with zero spacing can cascade into
  repeated rate-limit failures if the account's per-minute limit is still open on the next
  sentence, which 3 retries with a short backoff doesn't reliably clear.

v348 CHANGES (unchanged from the version this build started from):
- Audio recording is now review-gated instead of direct-commit. scripts/services/audio-generate.mjs
  still writes and commits the audio+timing files (so they exist and can be listened to) but no
  longer touches entry.audio/entry.audioTiming or commits data.json — the task now finishes
  awaiting_review instead of done, same three-way status split image-generate/image-finalize
  already use. Article text and images stay fully live throughout; only the audio itself waits.
- New audio review screen: a native player plus a sentence-highlighting display — every cue
  (heading and sentence) from the take's own result.cues rendered as its own span, highlighted in
  sync with playback via timeupdate, tap any sentence to seek there directly. This is a review-
  scoped parallel to the public article view's own wireSentenceCues()/light-bar system (not a
  shared instance of it — that one's tightly bound to the main article view's specific DOM and
  auto-scroll, which doesn't apply to a separate overlay never open at the same time), driven
  directly off the task's own result rather than a separately-fetched timing.json. New
  tkCueIndexForTime/tkSetActiveCue/tkRenderAudioReviewArticle, tested against mock cue data before
  shipping. Player source uses rawAssetUrl() (raw.githubusercontent.com) rather than the deployed
  site, so there's no GitHub Pages deploy-lag wait before a just-generated take can be reviewed.
- Approve (tkResolveAudio) sets entry.audio/entry.audioTiming and publishes — same pattern
  tkResolveFinal already uses for entry.img. Reject deletes the rejected take's two files via
  ghDeleteFile (the same helper sentence-reword's own audio-purge uses) rather than leaving them
  as orphaned dead weight in the repo, since nothing in data.json ever pointed at them.
- Panel title for an awaiting_review task now reads "Audio Review" specifically for audio-generate
  instead of the previously-hardcoded "Picture Review", which was only ever accurate when
  image-generate was the sole service that reached this status.

v347 CHANGES (unchanged from the version this build started from):
- Add Task's own selector state (Service, Category, Order by, Quantity, Overwrite) now remembered
  across sessions, same pattern as the GitHub token / audio settings — new tkAddFormFields via
  prefillTkAddForm()/saveTkAddFormSettings(), localStorage key tk-add-form-settings. Deliberately
  excludes the typed Start year/feast value itself: pool composition shifts as tasks get approved,
  so a remembered position would go stale fast — Start always resets to "earliest eligible."

v346 CHANGES (unchanged from the version this build started from):
- Audio recording brought into Task Automation as a real orchestrator service, replacing the
  separate "Record Audio Narration" batch form that triggered generate-audio.yml directly outside
  workLog.json. New scripts/services/audio-generate.mjs, a port of the standalone
  scripts/generate-audio.mjs into the one-task-per-entity handler pattern (ElevenLabs timestamped
  TTS per section, ffmpeg silence-gap + concat, cue-building, nextVersion() file naming — all
  carried over) — registered in orchestrator.mjs's SERVICE_HANDLERS. orchestrator.yml now installs
  ffmpeg unconditionally and passes through ELEVENLABS_API_KEY. Not ported: audio-log.csv (this
  follows every other service's convention of reporting through task.result/summary in the app
  itself, not a separate file nothing else reads). Also not ported, deliberately left standalone
  and unchanged: "List ElevenLabs Voices & Models" (a one-off lookup, no entity/review concept)
  and "Repair Audio Timing Gaps" (a maintenance tool for old timing files) — neither fits the
  per-entity task model this service implements.
- New audioGeneratePool() (index.html) — genuinely new selection this app didn't have before:
  entries with article text, nothing left over 40 words (entryHasLongSentence, same check
  sentenceRewordPool uses), and no audio yet unless "Regenerate even entries that already have
  audio" is checked. Registered as a batch service (Category/Start/Quantity, same picker as
  every other) — audio-generate joins TK_SERVICES/TK_BATCH_TYPES/TK_BATCH_HAS_OVERWRITE/
  TK_BATCH_OVERWRITE_LABEL.
- Voice & pacing settings fields (Import tab) now travel with each task instead of being read
  from env vars — new tkAudioPayload() captures them into task.payload at Add Task time, since a
  generic orchestrator run has no per-service custom inputs the old dedicated workflow_dispatch
  form had. The settings card itself is slimmed to just those fields (Voice ID through Narrate
  Headings) — the old category/count/start-year-or-feast picker, its preview, and the "Record
  Audio" button are gone, superseded by Task Automation's own Add Task. feastSortKeyOf() (the
  Saint feast-day sort helper this card's old picker also used) is preserved and now shared by
  sentenceRewordPool/audioGeneratePool. Settings now save on every change (same fix pattern as
  the GitHub token) rather than only on the old button's click, which no longer exists.
- Approve & Record: the "Record audio" checkbox on a proposed task's Approve screen — previously
  shown disabled with "not wired up yet" — is now live. Broadened beyond its original
  entryCreated-only case to also cover sentence-reword specifically: approving a reword always
  clears the entity's existing audio (see wlApplyTaskToDb), so this offers to queue a fresh
  recording right there, defaulting to checked since that's meant to be the routine path, not an
  occasional opt-in. New tkQueueAudioForEntity(), called from tkResolveCurrent() when checked.
  Requires a Voice ID configured first — shown disabled with that reason otherwise.
- New sync hook: Task List's Run button now also calls syncAudioStatusFromGitHub() after a run
  finishes, since audio-generate commits directly (no client-side apply step the way sentence-
  reword/image review have) and this session's db.entries had no other way to learn a run just
  recorded new narration.
- Not yet built: the ElevenLabs pronunciation-dictionary workflow (flag a mispronunciation, build
  a phrase-scoped rule, push to ElevenLabs, mirror in a repo file) — this was only ever designed
  in conversation, never implemented; still pending, deliberately out of scope for this pass.

v345 CHANGES (unchanged from the version this build started from):
- Sentence-reword: fixed a real bug in scripts/services/sentence-reword.mjs (this file itself is
  unchanged this version — logged here since the changelog is the unified record across both) —
  a reworded sentence could come back truncated mid-thought ("Pope Gelasius I, writing in" with
  nothing after it) and get spliced into the article as if it were a finished replacement.
  rewordSentence() never checked whether the API's response had actually finished. Now checks
  two things: the API's own stop_reason === 'max_tokens' (the direct, mechanical signal a length
  cap was hit — confirmed this really is a token-budget issue, not Claude producing bad content)
  and a new looksComplete() backstop (does the text end in real sentence-ending punctuation),
  which would catch an incomplete reply regardless of cause. Either one now retries with the same
  budget rather than accepting the fragment; max_tokens also raised 500 \u2192 700 for headroom.
  Verified against three mocked failure scenarios plus the normal path before shipping.

v344 CHANGES (unchanged from the version this build started from):
- Sentence-reword: found a second, likely bigger source of "long sentences that just never got
  touched" than the API-retry gap fixed last version — a paragraph containing an entry: cross-
  reference link is (correctly, per spec) never reworded at all, but scripts/services/
  sentence-reword.mjs previously skipped it with zero record, indistinguishable from "this
  paragraph never had a long sentence in the first place." New skippedEntryLink counter: still
  never touches a linked paragraph, but now checks (without fixing) whether it actually contained
  an over-length sentence, and reports the count in the parent scan task's summary, the child
  review task's own result, and a new note in the review screen itself (same place the apiErrors
  note from last version shows, both able to appear together). Old tasks predate this field and
  won't show the note, correctly — nothing new to report for them.

v343 CHANGES (unchanged from the version this build started from):
- Approve/Reject buttons (and the lock bar around them) taller, more padding — scoped to
  .tkLockBtns specifically so Add Task's own buttons elsewhere are untouched.
- Sentence-reword: scripts/services/sentence-reword.mjs's rewordSentence() now retries a
  transient failure (5xx, 429, or a network error) up to twice with backoff before giving up,
  instead of silently skipping that one sentence on the first hiccup. On a long article
  processing a dozen-plus sentences sequentially, one bad call was likely on any given run — this
  is almost certainly why a clearly over-length sentence was sitting unfixed while others nearby
  got caught. Does not retry a plain 4xx (bad request, bad key), since that would just fail the
  same way three times. Any sentence that still fails after retries now also surfaces directly in
  the review screen itself (new apiErrors/skippedTagMismatch on the child task's own result,
  threaded through tkRenderSentenceRewordReview's new third argument) rather than only in the
  parent scan task's summary — a red note under the fixed-count line saying how many, and that
  rejecting and requeuing will retry them. Old tasks predate these result fields and simply won't
  show the note, which is correct — there's nothing new to report for them.

v342 CHANGES (unchanged from the version this build started from):
- Task List's single "Task" column split into two: Task (which service — "Reword long
  sentences", "Finalize images", "Age backfill" — fixed width, ellipses if it doesn't fit, plain
  non-sortable header) and Entry (which saint/entry, if any — the old column's flexible width and
  what "sort by name" now actually sorts). Previously one blended column mixed entry names
  ("St. Andrew") with descriptions that happened to have an entry name baked in ("Finalize image
  for St. John Chrysostom"), which read inconsistently and couldn't be sorted by either piece
  cleanly. New tkServiceLabel()/tkEntryName() helpers; tkTaskName() (the review screen's own
  fallback header) is unchanged. A scan task with no entry (age-backfill-scan run manually) shows
  an em dash in the Entry column rather than a blank cell or its own id.

v341 CHANGES (unchanged from the version this build started from):
- Sentence-reword review, three refinements from real usage:
  - Fixed: a multi-sentence replacement from one patch rendered as one solid block of yellow
    instead of alternating shade by shade — the shade was keyed to patchIndex, not sentence
    position. Now driven by the same single running counter as the grey alternation, so yellow
    alternates sentence-to-sentence exactly like the surrounding unchanged prose does, patch
    boundaries or not.
  - Corrected/Original toggle changed from per-section to one shared state for the whole
    article: tapping any section's button now flips every section together (via
    #tkSentSections' own data-mode) and relabels every button to say what's currently showing
    ("Corrected" / "Original") rather than what tapping would do. CSS scoped to .tkSentHasFix
    specifically, so an unfixed section (single view only) is never hidden by the shared toggle.
  - Sticky header redesigned: year now leads, big and gold (matching the main timeline article
    view's own hierarchy) with the name underneath in the same sans-serif the "Task" panel
    title uses (previously the reverse, name large and serif). The "Fixed sections" checkbox
    (renamed from "Show only fixed sections") and its "N of M fixed" count moved into the same
    sticky block, on one line, so the filter stays reachable without scrolling back up.

v340 CHANGES (unchanged from the version this build started from):
- Settings tab reorganized/retired:
  - Removed "Suggest Next Batch to Work On", "Instruct Claude", and "Draft Article with Claude"
    entirely — HTML, click handlers, and the shared callClaude()/extractJson()/FACT_HINTS helpers
    they alone depended on. All three called the Anthropic API directly with no key attached,
    which only ever worked while this file ran as a claude.ai artifact — on this deployed site
    they've been non-functional the whole time, not just unused. (Draft Article had already been
    display:none since v282 for exactly this reason and was never actually reachable.)
  - Media Base Paths moved from Settings into Import, right after Publish to GitHub — pure
    relocation, every reference to it is by element id so no JS changed.
  - The now-empty Settings tab (panel-settings) removed entirely, along with its entry in
    MGMT_TAB_TITLES.
  - The bottom nav slot that opened Settings now opens Task Automation directly instead (same
    panel as the hamburger menu's Task : Automation row, same icon) — closes Manage first so
    the two full-screen overlays are never shown stacked. The generic tab-switching listener is
    now scoped to .mgmtTab[data-tab] specifically, since this button deliberately has no
    data-tab (it navigates away rather than switching to a sibling panel).

v339 CHANGES (unchanged from the version this build started from):
- GitHub token: switched persistence from the 'change' event (fires on blur) to 'input' (fires on
  every keystroke) — navigating straight from that field to Task Automation wasn't reliably
  blurring it first on every mobile browser, so v336's fix still wasn't sticking for that path.
- Sentence-reword review, redesigned around three real problems with the whole-article Before/
  After toggle from v334: no way to jump straight to what changed, comparing before/after meant
  losing your scroll position, and no way to tell "nothing to compare" from "the tool found
  nothing" at a glance.
  - Every section now renders BOTH its original and reworded text into the DOM up front (only
    the reworded text if it has no fix — nothing to compare there). A small Original/Corrected
    toggle sits right in that section's own header, only when it has a fix, and flips a
    data-mode attribute via CSS — no re-render, so nothing else on screen moves and scroll
    position never resets, exactly the "swap in place" behavior asked for.
  - New "Show only fixed sections" checkbox, remembered across sessions via localStorage
    (tk-sentence-hide-unfixed) — also a pure CSS toggle (hides .tkSentSection elements without
    the .tkSentHasFix class), so switching it doesn't re-render or move anything either.
  - tkRenderSentenceSections \u2192 tkRenderSentenceSectionSet: now returns {html, hasFix} per
    section instead of one combined string, so the caller can decide per-section whether to
    render one view or both.
  - Removed the old single global Before/After toggle (tkSentenceShowBefore/-For, #tkToggleSentenceView)
    entirely — fully superseded by the per-section version.
  - New sticky, larger name+year header (tkRvSticky/tkRvNameBig/tkRvYearBig) for this review
    specifically, replacing the plain tkRvName/tkRvMeta it used to share with every other review
    type — position:sticky against #tkReviewScroll's own scroll context, so it stays visible while
    scrolling a potentially long article section by section.
  - New delegated listeners for the toggle buttons and the checkbox, bound once (alongside
    tkChips' own) rather than per-render, since neither needs re-binding after a toggle — only a
    task switch actually changes the DOM they're delegating from.

v338 CHANGES (unchanged from the version this build started from):
- Task Automation's All/Queued/Review filter chips now have icons (2x2 grid, clock, document
  with checkmark) matching Tom's reference mockup — plain inline SVG (new .tkChipIcon wrapper),
  same technique most of the app already uses, reusing the existing .spChip column layout
  (icon above label) and .spChip.active color rule, so active/inactive state recolors both the
  icon and label together automatically via currentColor. The clock icon reuses a path already
  drawn elsewhere in the file rather than redrawing it. No new art assets — this component's own
  precedent of custom commissioned PNG-mask icons (Saints/Councils/Eucharistic Miracles chip
  bars) was considered but skipped here, since a grid/clock/document are simple enough shapes
  that hand-drawn line art matches fine without needing bespoke art.

v337 CHANGES (unchanged from the version this build started from):
- Fixed: sentence splitting broke on abbreviations ("St. Augustine" → two fake sentences at "St."),
  affecting both what counts as an over-length sentence server-side and how the review displays
  sentence boundaries. New shared SENTENCE_ABBREVIATIONS list (St./Sts./Dr./Mr./Fr./c./i.e./e.g./
  A.D./etc. and more) — a candidate boundary is skipped when the word right before the period is
  a known abbreviation, in tkSplitSentencesForDisplay (index.html), the batch-eligibility heuristic
  paragraphHasLongSentence (now reuses that same function instead of its own cruder split), and
  splitIntoSentences (scripts/services/sentence-reword.mjs) — all three kept in exact agreement so
  what's detected server-side, what's offered in the batch preview, and what's shown in review all
  draw the same boundaries.

v336 CHANGES (unchanged from the version this build started from):
- Fixed: sentence-reword's batch picker was offering entries that already have recorded audio —
  the original spec (skip those by default in a bulk sweep, since approving a fix purges the
  recording) never actually got carried into sentenceRewordPool() when this was rebuilt against
  the real Task Automation system. Restored, via the same "Regenerate even entries that already
  have one" checkbox image-generate uses — relabeled per type (TK_BATCH_OVERWRITE_LABEL) so it
  reads correctly for either "already has an image" or "already has recorded audio". Unchecked by
  default; switching Service now also resets it rather than carrying a stale check to a type it
  wasn't set on.
- Fixed: the GitHub token only ever got saved to localStorage from inside the unrelated "Save to
  GitHub (Publish)" button. Since Manage's fields are re-read fresh from localStorage every time
  the panel opens (prefillGh()), anyone using Task Automation without also happening to click that
  Publish button would find their token quietly gone next time Manage opened. Now saved on blur as
  soon as it's entered, independent of which button gets pressed afterward.

v335 CHANGES (unchanged from the version this build started from):
- Sentence-reword review: a proposal left over from before v334 (old single result.patch shape,
  one task per sentence) now says plainly that it predates the current review and to reject and
  requeue that entity, instead of silently rendering as if zero sentences needed fixing — which
  was indistinguishable from a task that genuinely found nothing.

v334 CHANGES (unchanged from the version this build started from):
- Sentence-reword review redesigned from one-task-per-sentence to one-task-per-entity, whole
  article at a time:
  - scripts/services/sentence-reword.mjs now bundles every long-sentence fix for an entity into a
    single `result.patches` array on one spawned `proposed` task, instead of spawning a separate
    task per fix. A paragraph with three long sentences is now one review, not three.
  - New review renderer (tkRenderSentenceRewordReview + tkPreviewSentencePatches +
    tkRenderSentenceSections + tkSplitSentencesForDisplay, plus a read-only locateTextInSections
    alongside patchTextInSections) shows the WHOLE article, not just the one changed paragraph.
    Every sentence is wrapped in its own span: one a patch actually touches goes yellow —
    alternating between two shades by patch index, so two edits sitting near each other read as
    distinct blocks rather than blurring into one — and every other untouched sentence gets a
    faint grey background, purely so its length is visible without counting words.
  - New "Show original" / "Show reworded" toggle (tkSentenceShowBefore, same local-view-only
    reset-per-task pattern as image review's tkFinalShowOriginal), defaulting to the reworded
    view. Before flips to the untouched original with the same sentences that would change still
    marked, so you can compare either direction without leaving the screen.
  - wlApplyTaskToDb() now applies either shape: a single result.patch (age-backfill and anything
    else unchanged) or sentence-reword's result.patches array, applied in order — a patch that
    fails to match is reported and skipped rather than aborting the ones that did.
  - Approve/Reject and the audio-purge-on-approve behavior are unchanged — sentence-reword still
    lands on the generic 'proposed' lock bar, and clearing entry.audio still only fires once at
    least one patch actually applied.

v333 CHANGES (unchanged from the version this build started from):
- New service: "sentence-reword". Reworked the sentence-length cleanup pass (previously a manual
  chat-based batch job) into a proper Task Automation service, following the same patterns the
  existing age-backfill-scan and image-generate services already use, rather than as a separate
  parallel system:
  - Registered in TK_SERVICES ("Reword long sentences") and TK_BATCH_TYPES, so Add Task offers
    the same Category/Start/Quantity batch picker image-generate uses. New sentenceRewordPool()
    (+ entryHasLongSentence()/paragraphHasLongSentence() heuristics) feeds it — same shape as
    imageCandidatePool(), including honoring the shared feast-day/year Order-by control.
  - One task per entity, handled server-side by the new scripts/services/sentence-reword.mjs.
    Scans each section's paragraphs (skipping any paragraph containing an entry: cross-reference
    link entirely), finds sentences over 40 words, asks Claude to reword just that sentence, and
    spawns one `proposed` task per fix — each carrying a single-edit patches-format tuple
    (['article', matchText, 'U', replacement]). This is the exact same shape age-backfill's
    spawned tasks already use, so it needed zero changes to renderTaskReview(), tkRenderArticle(),
    tkResolveCurrent(), or applyOnePatch() — the existing review/approve screen just works.
  - tkHasPendingTask() now also checks 'proposed' status (harmless for image-generate/finalize,
    which never reach that status) so a batch doesn't re-offer an entity that already has an
    unresolved reword proposal sitting in review.
  - The "Regenerate even entries that already have one" checkbox is hidden for sentence-reword
    (new TK_BATCH_HAS_OVERWRITE map) — there's no "overwrite" concept here, an entry either still
    has a sentence over 40 words or it doesn't. The "(regenerating)" note in the batch preview
    list is now also gated to image-generate only, for the same reason.
  - Audio invalidation: approving a sentence-reword proposal (wlApplyTaskToDb) clears the entry's
    audio field in memory alongside the text patch, so both publish together in the same
    data.json commit. New ghDeleteFile() + purgeStaleAudioFiles() then walk that entity's
    versioned audio+timing file pairs and delete them — but only called from publishToGitHub()
    AFTER its data.json commit already succeeded, never before, so there's no window where a live
    entry points at an already-deleted file.
  - Requires an ANTHROPIC_API_KEY repo secret (orchestrator.yml now passes it through) — the
    rewording itself runs on Claude alone, no OpenAI call.
  - Retires the parallel standalone sentence-reword system (separate workQueue.sentenceReword.json,
    its own Action, its own review panel) built in an earlier session before this one — that
    system never matched the app's real Task Automation architecture and should be deleted (see
    chat for the exact file list).

v332 CHANGES (unchanged from the version this build started from):
- Final image review now has a "Compare to original" toggle \u2014 flips the main image between
  the finished result and the medium-quality candidate that was actually used as the reference
  for the very first refinement pass (winningOriginal, new field on the image-finalize result,
  propagated forward unchanged through any later redo so it always points at the true original
  regardless of how many refinement rounds happened). Stays available after Approve too: an
  approved image-finalize task (status done, result.decision === 'approve') now also renders
  through the same review branch, toggle included, purely for viewing \u2014 the Approve/Redo/Back
  to candidates buttons only show while still pending. isFinalReview split into isFinalPending
  (drives the action buttons) and the broader isFinalReview (drives what's shown on screen).
  Tasks approved before this version won't have winningOriginal on their result, so the toggle
  button simply doesn't render for those \u2014 no error, nothing to compare against.

- A failed task (image-generate or image-finalize erroring out — an OpenAI 500, etc.) now shows
  its actual error message when you open it in Review, instead of falling through to the plain
  article-preview branch just because it has a valid entityId. New isErrorReview branch in
  renderTaskReview(), checked ahead of the entry/summary branches so this applies regardless of
  type. If it's a failed image-finalize, whatever reference image(s) it was using are shown too
  (they were never deleted — see below). Lock bar offers a single Retry button (new
  tkRetryTask()): a task's payload never changes once created, so retrying is just clearing the
  error and setting it back to queued for the next orchestrator run to pick up.
- Fixed a real bug behind a report that a redo note ("change the pope's expression") had no
  effect: scripts/services/image-finalize.mjs's refinement prompt told the model to preserve the
  reference image "as closely as possible... don't redesign the scene," with no carve-out for a
  note asking for a specific change — that blanket instruction was likely winning out over the
  note. Now states the note as an explicit exception when one is present.
- Candidates are no longer deleted at any point (previously image-finalize deleted the two medium
  candidates once the high-quality version was written). They're left in the repo so a person can
  come back later and reconsider the original pick, not just nudge the most recent result. The
  original pair (originalA/originalB in the task payload) is carried forward through every redo,
  so it stays reachable no matter how many refinement rounds happen. Final review now shows both
  originals below the current result, with a "Back to candidates" button (new
  tkRestartFromCandidates()) that re-opens the same Winner/Neither picker Picture Review used the
  first time — no new OpenAI call, since both images already exist on disk.
  Note: this is "kept indefinitely," not an actual time-based sweep — nothing currently deletes
  old candidates even after an entry is approved. Storage cost is trivial at this catalog's scale,
  but say the word if an actual cleanup pass (a real few-days-old sweep, or delete-on-approve)
  turns out to matter later; it isn't built yet.

- Added a second review step for images: previously image-finalize wrote the high-quality image
  and linked it into the entry automatically, with no human check on the refined result (only the
  earlier medium-quality candidate pick was reviewed). image-finalize now stops at
  awaiting_review instead — Picture Review shows the finished image with Approve / Redo. Approve
  sets the entry's img field and publishes immediately, no extra orchestrator run needed. Redo
  queues another image-finalize pass using the same final image as the new reference (the two
  original medium candidates are already gone by this point, deleted the first time this entity
  was finalized), carrying any notes typed in to steer the next attempt. New function
  tkResolveFinal() alongside the existing tkResolveImage(); renderTaskReview() now branches on
  image-finalize's awaiting_review state as well as image-generate's.
- Companion change in scripts/services/image-finalize.mjs (not this file): no longer sets
  entry.img or reports done itself; returns awaitingReview instead. Also now asks OpenAI for
  JPEG output directly (output_format/output_compression) instead of PNG, matching the same
  change already made in image-generate.mjs, so no PNG is ever written to the repo and no image
  library is needed to convert one after the fact.
- Fixed: image-finalize tasks (created by Picture Review's Winner button) had no way to be run
  directly — "image-finalize" was missing from TK_SERVICES entirely, so the Run panel's type
  filter dropdown only ever offered "Generate images" or "Age backfill." A run filtered to
  "Generate images" correctly reported nothing to do and left finalize tasks sitting at queued
  indefinitely, which looked stuck but wasn't \u2014 "Any service" would have picked them up the
  whole time. Added "Finalize images" as a selectable Run filter. Marked addable:false so it does
  NOT appear in Add Task's Service dropdown \u2014 a manually-added finalize task would have no
  entityId or candidate path and just fail, since this type only makes sense as Picture Review
  creates it.
- Fixed the Add Task batch selector's Prev/Next buttons showing literal "\u25c0"/"\u25b6" text
  instead of glyphs \u2014 those were JS-style escapes written directly into HTML, where they're
  never interpreted. Now uses &larr;/&rarr;, matching the existing audio card's own buttons.
- Added an explicit Order-by control (Feast day / Year) for the Saints category in the batch
  selector \u2014 previously Saints was silently locked to feast-day order the way the audio card
  always has been, with no way to queue images in plain chronological order instead. Hidden for
  every other category, where year is the only ordering that makes sense.
- Add Task now has a real batch selector for services that queue one task per entity, instead of
  only a bare Service+Description form. Category / Start (year, or feast day for Saints, with
  Prev/Next stepping) / Quantity / an Overwrite-equivalent, plus a live preview of what's about to
  be queued \u2014 built by generalizing the existing audio-recording card's own selector logic
  rather than reimplementing it. "image-generate" is the first service wired to it
  (imageCandidatePool(): needs article text, has no image yet unless the box is checked, matches
  the chosen category, and isn't already queued/running/awaiting review for this entity). Queuing
  a batch adds one task per resolved entity in a single save. The plain description form still
  applies to scan-type services like age-backfill, unchanged. Adding a future batch service
  (audio-generate, proofread) means one line in TK_BATCH_TYPES and one pool function alongside
  imageCandidatePool() \u2014 nothing else in the shared selector changes.
- Picture Review: Task Automation's review queue now handles image-generate tasks (status
  "awaiting_review") alongside the existing text-diff review for age-backfill-style proposals.
  Shows one candidate at a time via a direct raw.githubusercontent.com URL (so it's visible the
  moment the orchestrator commits it, not after Cloudflare's deploy lag). "Other image" toggles
  the candidate shown (local only, no save). "Winner" queues an image-finalize task for the
  chosen candidate plus any notes typed in; "Neither" re-queues a fresh image-generate for the
  same entity with the notes as guidance. Backing services: scripts/services/image-generate.mjs
  (candidates) and the new scripts/services/image-finalize.mjs (high-quality refinement pass via
  OpenAI's image-edit endpoint, using the winning candidate as reference so composition survives;
  patches the entry's img field and cleans up both candidate files once done).
- Registered "image-generate" as a known service (Task Automation's Run/Add Task dropdowns) and
  added an icon/title for the new awaiting_review status.
- Publish to GitHub and the Task : Automation panel's save no longer overwrite data.json/
  workLog.json wholesale. Both now re-fetch the current remote copy right before committing and
  overlay only what THIS browser session actually created, edited, or deleted — tracked via two
  new session sets (dirtyEntryIds/deletedEntryIds) touched at every point that mutates
  db.entries (manual editor save/delete, review Approve/Delete, the legacy Instruct Claude
  importer, Paste JSON's entries/patches import, and Task Automation's review-approve path).
  Anything a session never touched now always defers to the freshly-fetched remote version.
  Fixes a real data-loss path: previously, two people using the CMS over the same stretch of
  time — not even at the same instant — could have the second publish silently erase everything
  the first one had already committed, since the sha check only ever caught a same-instant
  collision, not two sessions each holding a copy that went stale over minutes or hours. Settings/
  locations/documents/carloLinks are unchanged (still a plain overwrite) — not part of the
  concurrent-review workflow today.
- The v323 attempt at the oversized-name bug in the Paste JSON results rows didn't actually fix
  it (confirmed by screenshot) — giving the nested name span its own font-size:inherit wasn't
  enough, for a cause not fully pinned down (the sibling .mImportSummaryLine, a single
  non-nested element with its own explicit font-size, rendered fine throughout). Rather than
  keep guessing at the exact mechanism, removed the nested bold-name span construction entirely:
  each row is now one plain text run (icon + full note text) with a single explicit
  font-size:14px, matching the one pattern that was already rendering correctly. No more nested
  spans left in that structure for a font-size or font-weight quirk to ride in on.
- v323 (unchanged): Paste JSON summary lines now omit "Imported"/"Carlo links"/"Patches" whenever
  that table had nothing to report, each present line gets its own line break, and patches read
  "X success, Y failed" instead of "X applied, Y skipped".
- v317 (unchanged): export search list styling, term highlighting, match count; Audio URL
  rename; Carlo Links export button removed.
- v316 (unchanged): Export tab search box filtering the export set.
- v315/v314/v313 (unchanged): search syntax, article highlighting, "=" full-text search.
