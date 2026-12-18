---
'google-maps-react-markers': patch
---

Better prop docs in your editor: the JSDoc of every `<GoogleMap>`, `<Marker>` and `<MapControl>` prop now has the full description, default and caveats from the API reference, which is generated from it. A few hovers were wrong and are fixed: `onLoad` fires again when `mapId` changes, a map without `className` fills its parent, and `style` is merged over `{ position: 'relative', overflow: 'hidden' }`. Types and behavior are unchanged.
