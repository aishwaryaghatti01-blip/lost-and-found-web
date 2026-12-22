/// <reference types="google.maps" />

// Cache the in-flight/finished loader so the script is injected only once per page
let loadPromise: Promise<typeof google.maps> | null = null;

// Global callback name the Maps JS API calls when it has finished loading
const CALLBACK_NAME = '__founditGoogleMapsReady';

// Extend Window with the loader callback slot
declare global {
  interface Window {
    [CALLBACK_NAME]: (() => void) | undefined;
  }
}

// Inject the Google Maps JavaScript API script with the given browser API key
export function loadGoogleMaps(apiKey: string): Promise<typeof google.maps> {
  // Return immediately if the API is already available on the page
  if (window.google?.maps) return Promise.resolve(window.google.maps);
  // Share the same promise between all callers (e.g. React StrictMode double mount)
  if (loadPromise) return loadPromise;

  loadPromise = new Promise<typeof google.maps>((resolve, reject) => {
    // Reject if the key itself is missing so callers can show the fallback map
    if (!apiKey || apiKey.trim() === '') {
      loadPromise = null;
      reject(new Error('Google Maps API key is empty'));
      return;
    }

    // Fail fast instead of hanging forever when the network or key is broken
    const timer = window.setTimeout(() => {
      loadPromise = null;
      reject(new Error('Google Maps script timed out'));
    }, 15000);

    // The API calls this global once google.maps is ready to use
    window[CALLBACK_NAME] = () => {
      window.clearTimeout(timer);
      if (window.google?.maps) {
        resolve(window.google.maps);
      } else {
        loadPromise = null;
        reject(new Error('Google Maps loaded without the maps namespace'));
      }
    };

    // Reuse an existing tag if one is already in the document
    const existing = document.querySelector<HTMLScriptElement>('script[data-google-maps-loader]');
    if (existing) return;

    const script = document.createElement('script');
    script.src =
      'https://maps.googleapis.com/maps/api/js' +
      `?key=${encodeURIComponent(apiKey)}` +
      '&v=weekly' +
      '&loading=async' +
      `&callback=${CALLBACK_NAME}`;
    script.async = true;
    script.defer = true;
    script.dataset.googleMapsLoader = 'true';

    // Surface script-level failures (blocked network, bad request) to the caller
    script.onerror = () => {
      window.clearTimeout(timer);
      loadPromise = null;
      reject(new Error('Google Maps script failed to load'));
    };

    document.head.appendChild(script);
  });

  return loadPromise;
}
