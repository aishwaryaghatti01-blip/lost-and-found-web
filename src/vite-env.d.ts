/// <reference types="vite/client" />

// Typed environment variables exposed to the browser bundle by Vite
interface ImportMetaEnv {
  // Mappls (MapmyIndia) static key for the India map view
  readonly VITE_MAPPLS_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
