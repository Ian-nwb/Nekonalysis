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
npx remotion render src/index.ts Places out/places --sequence
npx remotion render src/index.ts Rooms out/rooms --sequence
npx remotion render src/index.ts Wardrobe out/wear --sequence --image-format=png
```

`src/Story.tsx` is the vertical trailer for an Instagram story, under 60 seconds.

The app icon and the wallpapers are in `src/Wall.tsx`:

```bash
npx remotion still src/index.ts Icon out/icon.png --props='{"part":"full"}'   # also front, back, mono and splash
npx remotion still src/index.ts WallWide out/pc.jpg --scale=2 --props='{"g":"mochi"}'
npx remotion still src/index.ts WallTall out/phone.jpg --scale=1.3334 --props='{"g":"mochi","tall":true}'
```
