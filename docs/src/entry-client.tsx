import { ReactRouterProvider } from '@ksojecki/purpose-ui/react-router';
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { basename } from './app/projectConfig';
import { AppRoutes } from './app/routes';

export function startClient() {
  const rootElement = document.getElementById('root');
  if (rootElement === null) {
    throw new Error('Missing #root element for client startup.');
  }
  const app = (
    <StrictMode>
      <ReactRouterProvider>
        <BrowserRouter basename={basename}>
          <AppRoutes />
        </BrowserRouter>
      </ReactRouterProvider>
    </StrictMode>
  );
  if (rootElement.hasChildNodes()) {
    hydrateRoot(rootElement, app);
    return;
  }
  createRoot(rootElement).render(app);
}
