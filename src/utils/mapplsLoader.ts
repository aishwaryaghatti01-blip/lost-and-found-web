// Load the Mappls Web Maps JS SDK once per page. The script takes the static key
// as the access_token query parameter and calls the callback named in the URL
// when the SDK is ready.
const MAPPLS_SDK_SRC = 'https://sdk.mappls.com/map/sdk/web?v=3.0&access_token=';
const CALLBACK_NAME = '__founditMapplsReady';

// The parts of the Mappls SDK this app uses. The SDK types are not installed,
// so we describe only the classes and methods we call.
export interface MapplsMapInstance {
  setCenter(center: { lat: number; lng: number }): void;
  setZoom(zoom: number): void;
  addListener(event: string, handler: (...args: unknown[]) => void): void;
  remove(): void;
}

export interface MapplsMarkerInstance {
  addListener(event: string, handler: (...args: unknown[]) => void): void;
}

export interface MapplsOverlayInstance {
  addListener(event: string, handler: (...args: unknown[]) => void): void;
}

// The global object the SDK script puts on the window.
export interface MapplsNamespace {
  Map: new (elementOrId: HTMLElement | string, options: Record<string, unknown>) => MapplsMapInstance;
  Marker: new (options: Record<string, unknown>) => MapplsMarkerInstance;
  Polyline: new (options: Record<string, unknown>) => MapplsOverlayInstance;
  Circle: new (options: Record<string, unknown>) => MapplsOverlayInstance;
  remove?: (options: { map: MapplsMapInstance; layer: unknown }) => void;
}

declare global {
  interface Window {
    [CALLBACK_NAME]: (() => void) | undefined;
    mappls?: MapplsNamespace;
  }
}

// Remove a marker, polyline or circle from the map. Mappls removes layers with
// the top level mappls.remove() helper.
export function removeMapplsLayer(map: MapplsMapInstance, layer: unknown): void {
  try {
    window.mappls?.remove?.({ map, layer });
  } catch {
    // The SDK may already have dropped the layer with the map
  }
}

// One shared load per key, so a second call (for example a React StrictMode
// remount) reuses the same script tag instead of loading the SDK twice.
let pendingLoad: { key: string; promise: Promise<MapplsNamespace> } | null = null;

// Load the Mappls SDK with the given static key. Rejects when the key is empty,
// the script fails to load, or the SDK does not become ready in time.
export function loadMappls(apiKey: string): Promise<MapplsNamespace> {
  if (window.mappls?.Map) return Promise.resolve(window.mappls);

  const key = apiKey.trim();
  if (!key) return Promise.reject(new Error('Mappls API key is empty'));
  if (pendingLoad && pendingLoad.key === key) return pendingLoad.promise;

  const promise = new Promise<MapplsNamespace>((resolve, reject) => {
    let settled = false;
    let timer = 0;
    let poll = 0;

    const cleanUp = () => {
      window.clearTimeout(timer);
      window.clearTimeout(poll);
      // The SDK may still call the global later, so keep it callable
      window[CALLBACK_NAME] = () => {};
    };

    const finish = () => {
      if (settled) return;
      if (!window.mappls?.Map) return;
      settled = true;
      cleanUp();
      resolve(window.mappls);
    };

    const fail = (message: string) => {
      if (settled) return;
      settled = true;
      cleanUp();
      reject(new Error(message));
    };

    // The SDK calls this global when it is ready
    window[CALLBACK_NAME] = finish;

    // Fail instead of hanging when the SDK cannot be fetched or the key is rejected
    timer = window.setTimeout(() => fail('Mappls script timed out'), 15000);

    const script = document.createElement('script');
    script.src = `${MAPPLS_SDK_SRC}${encodeURIComponent(key)}&callback=${CALLBACK_NAME}`;
    script.async = true;
    script.defer = true;
    script.dataset.mapplsLoader = 'true';
    script.onerror = () => {
      // Remove the failed tag so a later mount can try again
      script.remove();
      fail('Mappls script failed to load: check the static key and its domain whitelist');
    };
    script.onload = () => {
      // Some SDK builds skip the callback. Check for the global for a few seconds.
      let tries = 0;
      const check = () => {
        if (settled) return;
        if (window.mappls?.Map) {
          finish();
          return;
        }
        tries += 1;
        if (tries < 50) poll = window.setTimeout(check, 100);
        else fail('Mappls loaded without the mappls global');
      };
      check();
    };
    document.head.appendChild(script);
  });

  pendingLoad = { key, promise };
  // Clear the cache on failure so a later mount can try again
  promise.catch(() => {
    if (pendingLoad?.promise === promise) pendingLoad = null;
  });
  return promise;
}
