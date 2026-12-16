import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './pages/newtab/App';
import { injectFontStylesheet } from './utils/fonts';
import './index.css';

injectFontStylesheet();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
