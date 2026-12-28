import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import { buildJsonLdGraph } from './data/siteData';

export function render() {
  const html = renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  const jsonLd = JSON.stringify(buildJsonLdGraph(), null, 2);
  return { html, jsonLd };
}
