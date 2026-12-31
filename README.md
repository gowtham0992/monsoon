# MONSOON · The islands we caught

[Play MONSOON · The Islands We Caught](https://gowtham0992.github.io/monsoon/) · [MIT license](LICENSE)

![Gameplay from MONSOON · The Islands We Caught](preview.jpg)

Mio is a fisher in a coastal world that lives between two oceans. This WebGL 2 voyage follows her first catch. It starts on a boathouse roof. The sky is an ocean, and the things you catch become part of the map.

## Play

Open releases/MONSOON.html in a modern browser, or run npm start and visit http://127.0.0.1:4477/. The local server is bound to this computer. A separate MONSOON-web.zip contains the static site.

1. **Set sail** launches the skiff down the roof and into the canal. After the splash, choose **Explore bay** or **Sail out**.
2. On foot, use WASD, arrows or the thumbstick. Shift runs. Drag to rotate the view. E or Space interacts. Greet Sumi, follow her through the teahouse door, open the sluice by the old mill or cross the bridge. Find Nami in Paper & Light, across the water. Draw on the paper, try a stencil, or add a few strokes of your own. Fold the lantern, carry it to the steps at the east end of Wishing Bridge and release it. Watch the sky. Walk to take back the camera. You can return to Nami to paint again. If you head to sea before the release, the lantern rides on your skiff.
3. Return to the west jetty to board. In open water **Cast line** brings down an island. The boat stops at the first catch on a fresh map. **Go ashore** brings the boat around to the pier. Walk to the bell and ring it. Walk back to the end of the pier to board.
4. Steer with A and D. W accelerates, S reverses. In open water F flips between the two seas. In the harbour F toggles cruising. On foot it boards the skiff at the pier.
5. Open the logbook with J to see the local map or sea chart. The logbook still offers instant travel to caught islands and a return to Lantern Bay.

Double tap or double click to inspect the character. The wheel adjusts framing. The logbook includes a reduced-motion option, the most recent lantern drawing and a weather control. Auto follows the weather cycle. The sluice also brings a short shower. Rain recedes during a wish and in the Upper Sea.

Each seed has its own local save, held by this browser on this origin. Use ?seed=8721 to explore another map. Clearing site data loses that record. The starting point and first catch are consistent for orientation. Each new voyage begins at home. When available, local storage restores the islands, bell stamps and harbour discoveries. Each reload starts on the roof.

## Beyond the bell

Catch an island and walk up its pier. The upper button at the bell opens a passage. **R** crosses it in either direction. The original bell and paper post are still there. On Bellflower Isle choose **Find the station**.

| World | What to look for |
| --- | --- |
| The last tram | A departure clock and a ticket punch on the platforms above a flooded city |
| The kite sea | Two tethers, golden wind gardens and a way to ride a carp |
| The orchard of dusk | Fox cubs waiting near the lanterns and their mother across the water |
| The walking shrine | A pair of shells and a drum on the sea floor |
| The snow atlas | Two brass dials in a frozen observatory beneath the aurora |

Walk with the usual controls, or tap the destination at the top of the screen to follow a path. **G** does the same. Moving cancels guidance. Tap the action or use **E** near an object. Each world contains an unmarked side trail. The island's keeper will remember how the story ended. A charm appears at the bell. The logbook lists discoveries on the corresponding island.

Each island address independently generates a route within its family, a story variation, keepsake detail and scenery. The five main plots repeat across the sea. Completed interactions are saved separately by island. Partial dial turns, partially played drum rhythms and the exact walking position are temporary.

## Rain gardens

At any island, walk a few paces up the pier, then turn left toward the parasol. Meet the keeper. In Auto weather you can **Ask for rain**. Under the shower, approach the blue bowl, choose **Open the rain lily**, then **Call the moths**. Hold still for a silk moth to settle on Mio’s hand. A planted lily stays open even after the weather clears. The logbook remembers visits, introductions and flowers separately for each island.

A full day lasts about four minutes of unpaused play. Fishers work at dawn, keepers return to the bench and drink tea during daylight, tend lamps at dusk and sleep at night. Rain takes priority over their usual work. Keepers respond when Mio comes close. Startle the egrets and then give them a few seconds to return.

## The paper post

Nami’s father folded letters into paper cranes. Five of them are still out at sea. On Bellflower Isle, walk up the pier to the bronze bell and choose **Echo the bells**. The ordinary bell ritual is still available separately. Press Q for the island encounter, then tap the instruments or use their numbered keys. Escape leaves the encounter. A wrong strike automatically replays the pattern. R replays it on request.

| Where | How to recover the letter |
| --- | --- |
| Bell tower | Repeat the four strikes by watching or listening. |
| Wind garden | Align all three red sails. The last wheel also drives the first. |
| Lantern tree | Light every lamp. Pulling a lamp also switches its immediate neighbours. |
| Lost shrine | Catch the three pearls in order as they pass through the gold rings. Misses can be retried. |
| Lighthouse | Turn each mirror to route the beam to the star. |

The logbook’s **The paper post** section keeps the letters and lets you follow a missing theme at sea. Carry a crane back through the canal or return home through the logbook. Find Nami across the bridge in Paper & Light. Tap **Give Nami the post** or press Q. Delivered cranes hang in her shop. Her replies stay in the logbook. Each theme has one letter across the entire sea, and the mechanisms can be played again. Leaving a partially solved puzzle resets that puzzle.

## Development

Use Node 22. Install with npm ci --no-bin-links on an external volume. Run npm test, npm run build and npm start. The site has no runtime CDN, backend or account requirement. Add ?stats for the performance overlay. The private recorder runs separately with node tools/studio.mjs, using the canvas and game audio at http://127.0.0.1:4478/. The recorder does not read or change the player's save.

The generator uses a 5 by 5 active grid around a double-precision boat position. Neighbouring cells have independent, repeatable seeds. In the packaged build a worker prepares the more detailed island meshes as they approach. It falls back to the main thread if workers are unavailable. The island types include a striped lighthouse with a turning lamp. Schools summoned by the bell vary with the island. Look for jellyfish above the second sea. A separate camera renders the water reflection. A deforming spine and articulated fins drive the whale. A bell summons a school of fish with individual trajectories and a temporary change of light.

Nami, Mio, the skiff and the whale use original generated image references, private Tripo reconstructions and Blender reductions. The optimized GLBs are in public. Portrait lighting, grip placement and poses are driven by the game. The foliage, shopfronts, sky and material atlas use original generated artwork. The Copper Kettle and Paper & Light are walkable sets built with real geometry. Other shopfronts use painted backdrops. Prompts and processing scripts are included. The original instrumental, ambience and landing sounds are from Sound. Three.js and Cinzel are distributed with their notices.

## Art review

See [the playthrough review](QUALITY.md) for the inspected routes, frame counts and known limitations.

Open /review.html?grid&spray for the landing or /review.html?grid on the local development server for a contact sheet or /review.html?t=7.4 for a single shot. Add &low for reduced motion. Use /review.html?qa to measure rendering and cleanup over three scene cycles. Use ?grid&sky for the lantern ascent, ?grid&ocean for the open-water run and ?grid&ocean&flip for the horizon change. Add &rain for a shower. The review page stays out of the distribution.

Run the private recorder once per take. The default run uses the koi design and visits both shops. For the open sea run add ?ocean to the recorder URL. For the first letter round trip use ?post. It includes captions drawn from the game's current text, with the other HUD elements omitted. Use ?garden for the west deck and moth encounter. Those four runs feed controls into the live simulation with the HUD omitted from the canvas recording. The fifth route, ?worlds, is a spoiler reel of staged checkpoints. It moves between islands with the first two encounters already marked complete on each one. With ffmpeg and ffprobe installed, run node tools/frame-audit.mjs followed by the paths to the recorded MP4s. Each report in evidence includes one row per frame, time, brightness, contrast, and change from the previous frame, plus a contact sheet around the largest changes. Small changes can mean a quiet scene or an encoder hold. Review the original images to distinguish them.

Mio's 15 joints are weighted against the neutral mesh and relaxed across welded triangle neighbours. The rod follows her right palm. Running node tools/checkPose.mjs reports local deformation in the opening, casting and walking poses. Tests check the same rig with the actual skiff and character geometry.

The local shadow map uses the same deforming cloth, skin and leaf cutouts as the main camera. Close-range focus, contact shading, film grain, highlight diffusion and colour grading share one screen pass. The moon and its reflection use the same direction. Near the shrine, ringing the bell drives the rope, lighting and the spiral of fish together.

## Scope

The game has one authored harbour, two accessible shops, five harbour discoveries, five island themes with five playable worlds, five letter encounters, west gardens with five keeper designs and a bell ritual. The market guide in the recorder follows waypoints by applying ordinary motion and action inputs. Live play is free. The launch uses an authored ramp, gravity in flight, a damped spring for the hull and ballistic droplets with a shader for disturbed water. Small prop collisions and waves are approximate. No new external model purchases are needed for this build.

## License

Original project code is available under the [MIT license](LICENSE). Three.js is distributed with its own license in the web package. The Cinzel font is covered by [the SIL Open Font License](public/OFL.txt). Generated artwork, models and audio are credited above. The code license does not grant separate rights over third-party material.
