# MONSOON · the islands we caught

## Direction

Fishing changes the geography. The game opens in a small boat on a tiled rooftop under a living ocean. A humpback swims above the eaves. The player follows its path out of Lantern Bay, casts into the sky and guides a whole island into the lower sea. The next time the player sails past, the island is still there.

A quiet game about building a place worth returning to. No scores, fail screens, levels or end of the map. Preserve a sense of scale from a single lantern to a migrating animal. Every interaction must work from a phone.

## First build

1. Explore and return. Give every patch of water a stable address from the seed and signed grid coordinates. Travel ten thousand patches, reverse and compare the original layout. Save only what the player has changed.
2. Make the first catch tangible. The island is always a mesh. The fishing line must follow the rod to its anchor, and lowering the island must change collision, the sea and the chart together. Reloading cannot duplicate a catch.
3. Art direct one harbour. Test the starting angle, the whale silhouette, the lane out of town, parallax at the waterline and the sense of distance in portrait and landscape.
4. Prove an unbounded journey. Keep a fixed neighbourhood and draw relative to the boat. Keep distant islands cheap. Watch for a rising geometry count, vanishing catches or seam jumps as cells recycle.
5. Package the build, check both touch and keyboard, save a short in-game recording and a local checkpoint.

## Engineering decisions

A single Three.js application, served locally or packed into a portable file. A single finite handcrafted map would be easier to light, but would put a hard edge on exploration. Unseeded randomness breaks navigation and save data. Instead use a fixed generator version, signed coordinates and a separate seed-specific set of landed islands. Store that set and the chart locally. Save failures must leave the current journey playable. A future change to the generator needs a new version and migration.

The first build budgets 25 active cells. At ten times the distance, geometry stays constant. At thousands of catches, move the chart to indexed storage and page the history if saves start taking measurable frame time. Derived meshes and cached instances can be regenerated. Never evict a discovery to recover VRAM.

## Playable checkpoint

The two-sea crossing and the first bell ritual moved into the initial build. Seven simulation checks cover the catch, revisits, distance, steering and crossing. Three scene checks cover mesh integrity, the line and the bell school. The first night sequence uses 418 fish. Test that the visual silhouette is legible in portrait, that the whale does not obscure the catch, and that the pier stays reachable on small islands.

## Expansion after the first voyage

- Give three islands unique inhabitants and a request that can only be solved by bringing two places together.
- Give the upper sea a dedicated ecology. Carry a shell from below, swim among the whales and look down at the exact map the player made.
- Author walkable interiors with small rituals. The first is a rain-sensitive teahouse that closes its shutters in a storm.
- Add seasonal migrations, nocturnal markets, rare visitors, optional shareable routes and a playable journal of remembered places.

Measure each addition against the original harbour, including on a physical phone. Keep the build private until a publishing decision.
