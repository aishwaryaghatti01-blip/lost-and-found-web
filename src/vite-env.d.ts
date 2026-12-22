/// <reference types="vite/client" />

// Typed environment variables exposed to the browser bundle by Vite
interface ImportMetaEnv {
  // Google Maps browser (JavaScript API) key used by the Map Radar view
  readonly VITE_GOOGLE_MAPS_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
