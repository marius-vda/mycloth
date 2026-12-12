# mycloth (clothing.catalog)
Add all your clothes into a catalog where you can assemble and save items.
Follow friends and celebrities to explore their closet and outfits.
Post an outfit of the day to your feed.
Like, comment and share friends' outfits.

A mobile-first digital closet: snap your clothes (backgrounds removed automatically), tag them in a few taps, build outfits and pin your Top 4 to your profile.

See [HOW_TO_RUN.md](HOW_TO_RUN.md) to try it.

## Code map

- `src/types.ts`, `src/taxonomy.ts`: data shapes, categories, colours, outfit slots
- `src/data/store.ts`: the storage interface the whole UI uses; `idbStore.ts` implements it with IndexedDB (a Supabase version can be added later)
- `src/lib/`: pure logic (filters, Top 4 pins, colour detection) and image helpers (resize, background removal)
- `src/components/`: screens and sheets
- `test/`: Vitest tests (`npm test`)
