# google-maps-react-markers

## 3.0.4

### 🐛 Bug Fixes

- [#438](https://github.com/giorgiabosello/google-maps-react-markers/pull/438) [`7d7ca92`](https://github.com/giorgiabosello/google-maps-react-markers/commit/7d7ca922a911763c87e113bfadaa910afe287f9b) Thanks [@giorgiabosello](https://github.com/giorgiabosello)! - Better prop docs in your editor: the JSDoc of every `<GoogleMap>`, `<Marker>` and `<MapControl>` prop now has the full description, default and caveats from the API reference, which is generated from it. A few hovers were wrong and are fixed: `onLoad` fires again when `mapId` changes, a map without `className` fills its parent, and `style` is merged over `{ position: 'relative', overflow: 'hidden' }`. Types and behavior are unchanged.

## 3.0.3

### 🐛 Bug Fixes

- [#419](https://github.com/giorgiabosello/google-maps-react-markers/pull/419) [`9fd0698`](https://github.com/giorgiabosello/google-maps-react-markers/commit/9fd0698834d7c6135088e7bcace9563f3d0d1eb7) Thanks [@giorgiabosello](https://github.com/giorgiabosello)! - Advanced markers listen to Google's `gmp-dragstart`, `gmp-drag` and `gmp-dragend` events instead of the deprecated `addListener` drag events, so the Maps JavaScript API no longer logs "Please use addEventListener with 'gmp-' events instead of addListener". `onDragStart`, `onDrag` and `onDragEnd` keep the same signature and still get the live `latLng`. With the advanced renderer on API 3.66 and later, their `event` is now Google's `gmp-drag*` event instead of the underlying pointer event. With `version` pinned to 3.64 or 3.65, which never fire the `gmp-` drag events, the legacy events are still used.

## 3.0.2

### 🐛 Bug Fixes

- [#408](https://github.com/giorgiabosello/google-maps-react-markers/pull/408) [`3d47eea`](https://github.com/giorgiabosello/google-maps-react-markers/commit/3d47eea44560e382d2fad0c63b061b9ee3f49297) Thanks [@giorgiabosello](https://github.com/giorgiabosello)! - `options` changes apply only the keys that changed: changing one option (for example `styles`) no longer re-applies the others over what the user did on the map, such as the map type picked with Google's control. `<MapControl>` keeps its content mounted when `position` changes, so React state inside it survives, and it logs an error for an invalid position instead of rendering nothing silently.

## 3.0.1

### 🐛 Bug Fixes

- [#404](https://github.com/giorgiabosello/google-maps-react-markers/pull/404) [`da276d6`](https://github.com/giorgiabosello/google-maps-react-markers/commit/da276d69839930df0d91ecf250a1da28215b1d43) Thanks [@giorgiabosello](https://github.com/giorgiabosello)! - Clicks on buttons, links and other elements inside a draggable overlay marker reach them again. The overlay drag no longer uses pointer capture, which sent the click to the marker container; it follows the pointer on `window`, and the click that ends a drag is still swallowed, on the marker and on the map.

## 3.0.0

### 💥 BREAKING CHANGES

- [#395](https://github.com/giorgiabosello/google-maps-react-markers/pull/395) [`948c94c`](https://github.com/giorgiabosello/google-maps-react-markers/commit/948c94c) Thanks [@giorgiabosello](https://github.com/giorgiabosello)! - v3: rewrite for React 19 and Next.js 16.

  - New `<Marker lat lng>` component: put any React content inside. Children with `lat`/`lng` are no longer cloned.
  - Markers use `AdvancedMarkerElement` when the map has a `mapId`, and a rewritten overlay otherwise (`markerRenderer` to choose).
  - Drag and drop with mouse and touch on both renderers; `anchor`, `zIndex`, `title`, `onClick` on markers.
  - Map events as props, reactive `options`, controlled `center` and `zoom`, `onChange` with `{ center, zoom, bounds, bbox }`.
  - `useMap()`, `useMapsLibrary()`, `useGoogleMapsStatus()` and `<MapControl>`.
  - Loads the API with `@googlemaps/js-api-loader`, once per page, and reuses an API already on the page.
  - Server rendering and React Server Components: no `window` access during render, hydration without mismatches.
  - ESM only, React 19 peer dependency, Node.js 22.12+.

  See the migration guide: https://giorgiabosello.github.io/google-maps-react-markers/docs/migration/v3
