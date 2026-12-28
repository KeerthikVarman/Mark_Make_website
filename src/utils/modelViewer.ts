let modelViewerPromise: Promise<unknown> | null = null;

export function ensureModelViewerLoaded(): Promise<unknown> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.customElements?.get('model-viewer')) return Promise.resolve();
  if (!modelViewerPromise) {
    modelViewerPromise = import('@google/model-viewer');
  }
  return modelViewerPromise;
}
