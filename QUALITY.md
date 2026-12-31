# MONSOON playthrough review

## Beyond the Bell

Watch the five scenes (local file `releases/MONSOON-Beyond-the-Bell.mp4`) or step through the footage (local file `releases/Frame-Review.html`). This is a spoiler reel from the private studio. It moves to a different island between chapters, starts each world with both initial tasks completed and uses the live path follower, actions, sound and camera to show the finales. The older films below predate this expansion.

The export has 2,633 frames, 0 flat frames and 4 near-still frames. The longest consecutive run of near-still frames was 1. This scan describes the recorded film. Device performance varies. Three reduced-motion review cycles reported zero tracked geometries and textures after teardown. The longest source frame interval was 115 ms at the transition into the orchard. The reel predates the last adjustments to the unmarked object close-ups. Those objects are outside the preview route.

- Checked route availability for four points on each of 1,200 seeded islands. Ran the full logic for all three main actions and the unmarked discovery, exited and restored saves on 40 islands. All five world families occurred in that sample.
- In the browser, manually used an older save to reach the bell, enter the station and complete the ticket, lever and platform bell steps. Returned to the pier, reloaded and checked that the tram, earlier letter and rain lily were all recorded.
- The other four stories were checked through the simulation and visual review. They were not all manually played from a fresh save on a physical phone.
- Use `/review.html?worlds&t=33.3` to inspect the flying carp, or `/review.html?isles=2&beyond=6&t=2&node=4&bits=7&moment=4` for a fox reunion. Recreate the reel using `node tools/studio.mjs` and the studio's `/?worlds` route.

## Rain gardens

Watch the uncut encounter (local file `releases/MONSOON-Rain-Garden.mp4`) or review individual frames (local file `releases/Frame-Review.html`). Automatic inputs steer the boat and walk Mio to the west deck. The capture retains the live game audio and draws the keeper’s current dialogue in the video. The other HUD elements are omitted. Earlier recordings below predate this build.

The 59.8 second export contains 1,793 frames. The scan found zero flat frames and 29 isolated near-still frames. No two near-still frames were consecutive. The longest interval between input video packets was 58 ms. This describes the capture on this computer.

- An older save with one delivered letter restored correctly. Played the garden, called rain, opened the lily and summoned moths. After reloading, the journal showed the bloom, the keeper and the old delivery. Returned in clear weather and checked the new greeting.
- Simulated all five approaches and returns, the daily occupations, weather choices, a second island, invalid state, repeated visits, and the egrets settling. Checked both the narrow portrait layout at 390 × 844 CSS pixels and a 1280 × 720 landscape view. This does not establish performance on a physical phone.
- Three reduced-motion scene cycles reported zero allocated render geometries and textures after teardown. The visible cast is local to the nearest landed garden. Outside that area the routine is calculated from the game clock on arrival.
- The fourth recording can be repeated through the private recorder’s `/?garden` route. Use `/review.html?garden&t=53.6` to inspect the silk moth, or `/review.html?qa&garden&low` for the review grid.

## The Paper Post

This earlier build added five playable encounters and a return to the lantern maker. Watch the first delivery (local file `releases/MONSOON-Paper-Post.mp4`) or step through it (local file `releases/Frame-Review.html`). The new recording uses the portable game, a private save, automatic control inputs and original game audio. The full trip uses the skiff in both directions. It includes captions from the current puzzle and dialogue in place of the ordinary HUD. Earlier Lantern Bay and Upper Sea recordings below predate these changes.

This export has 2,261 frames. The luma scan found 0 flat frames and 14 near-still frames. The longest near-still run was 3 frames. Check the source footage for movement and composition.

- Played a fresh save through the first catch. Walked to the bell, tried a wrong answer, replayed the cue, and recovered the letter at 390 × 844 CSS pixels. After a reload, the letter and the chosen lighthouse bearing were still present. Walked across the bridge to Nami and checked the reply in the logbook.
- Tested all five instruments through the simulation, across four seeds per theme. Also checked the multi-letter handover, replay, retry, camera continuity on the return journey and old saves. The test checks continuous player movement. Camera framing was reviewed separately in images.
- Visually checked the instruments, the shrine keepsakes, the first crane, the final flock and Nami’s sightline with all five hanging in her shop. The four later puzzles were not each played through from a fresh save with live touch controls.
- Recreate the third run with `node tools/studio.mjs` and the recorder’s `/?post` route. Use `/review.html?post&t=55.3` for the turn toward the home dock. The frame viewer includes 12 markers for this route.

## Earlier review

Both recordings follow ordinary movement and interaction rules. The capture server uses its own temporary game, a canvas stream and the in-game audio bus. Each take is continuous. Playback is encoded at 30 frames per second, with a short fade on the audio at the end. The HUD is outside the captured canvas. The market guide uses the koi design. The custom artwork and Undo checks were done separately in live play.

The scanner compares consecutive downsampled luma frames at 192 × 108. A mean absolute change below 0.15 on a 0–255 scale is flagged as near-still. A within-frame standard deviation below 4 is flagged as flat. Both are prompts for visual inspection. The measurements include encoder behavior and do not measure game FPS on other devices.

## Reviewing the films

Open Frame Review (local file `releases/Frame-Review.html`) next to all five MP4 files. Select a route and a scene, pause, then use Left and Right to step through adjacent frames. The frame numbers start at zero. The review page matches these exports. Its frame arithmetic was unit tested in both directions against the counts in the video streams, including all 51 markers. The browser tool blocked file URLs, so local playback in this separate viewer was not checked.

## Frame checks

| Recording | Frames | Flat | Near-still frames | Longest consecutive run |
| --- | ---: | ---: | ---: | ---: |
| Quay (earlier) | 1567 | 0 | 9 | 4 |
| Lantern Tide (earlier) | 1732 | 4 | 36 | 2 |
| Lantern Bay | 1868 | 0 | 4 | 1 |
| Upper Sea | 2004 | 0 | 0 | 0 |

The longest interval between source video packets around the wish (45.4–46.2 s) was 91 ms in an intermediate capture. After preloading the village lighting and multisampled render pass it was 53 ms in the retest. These are separate live runs, with different route lengths and timing. The original festival, boat and travel sequences have changed during development. Warm-up, navigation and performance differences all affect the totals.

## Visual inspection

- On the old quay recording the sustained hold occurred at 2.93 s. In review the opening also revealed a rectangular hole in the water and, during a correction, foam inside the boat. The depth adjustment now follows the low part of the landing. The skiff lamp stays visible through the impact.
- At the teahouse exit, a support intersected the walking path. The posts are now at the waterfront. Lantern heights follow their suspension cable. The camera eases through the doorway and lets nearby scenery fade where it obstructs Mio.
- At the workshop, Nami and the lantern share the frame. Manual testing covered a blossom stencil with a freehand stem, Undo, folding, reloading and finding the same strokes in the logbook. The journal was also checked at 390 × 844 CSS pixels.
- On Wishing Bridge the stars rise above the floating island instead of overlapping it on the starting map. Moving returns the view to the player. The weather and sky sequence can continue.
- At sea, boarding, camera rotation, bell response, the two horizon turns, the jellyfish and the return were checked. Additional stills covered all five island themes. A custom lantern was checked on the boat in the Upper Sea. Test pages ran three render / dispose cycles with the reported geometry and texture counts returning to zero.
- The two tours cover the starting seed. Free combinations of camera angles, generated islands, collision edges and slower physical phones remain outside this review. Artificially hidden foreground scenery can still show a stippled edge briefly. The five island themes retain the original bell interaction alongside their new activities.

## Repeating the review

Run `npm test`, `npm run build` and `npm start`. Check the review grids in the README. Use `node tools/studio.mjs` once per take. Run `node tools/frame-audit.mjs releases/MONSOON-Lantern-Bay.mp4 releases/MONSOON-Upper-Sea.mp4` to recreate per-frame JSON and the peak comparison sheets. All review data stays in the local evidence directory.
