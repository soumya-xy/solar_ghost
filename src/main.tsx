import * as L from "leaflet";
if (typeof window !== "undefined") {
  (window as any).L = L;
  (window as any).type = "";
}

import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
