---
'google-maps-react-markers': patch
---

Advanced markers listen to Google's `gmp-dragstart`, `gmp-drag` and `gmp-dragend` events instead of the deprecated `addListener` drag events, so the Maps JavaScript API no longer logs "Please use addEventListener with 'gmp-' events instead of addListener". `onDragStart`, `onDrag` and `onDragEnd` keep the same signature and still get the live `latLng`. With the advanced renderer on API 3.66 and later, their `event` is now Google's `gmp-drag*` event instead of the underlying pointer event. With `version` pinned to 3.64 or 3.65, which never fire the `gmp-` drag events, the legacy events are still used.
