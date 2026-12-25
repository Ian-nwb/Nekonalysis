# The trailer

It is drawn with the app's own cats, rooms and places (`../src/art`) and plays the app's own music (`../assets`), so it always matches the app. The clips in `public/clips` are recordings of the app itself.

```bash
npm ci
npm run studio   # look at it, scene by scene
npm run render   # makes out/nekonalysis-trailer.mp4
```

`src/Trailer.tsx` is the timeline: every cut sits on a beat of the music. The scenes are in `scenesA.tsx` to `scenesE.tsx`.

The pictures of the rooms and places on the download page come from here, too:

```bash
npx remotion sequence src/index.ts Places out/places
npx remotion sequence src/index.ts Rooms out/rooms
```
