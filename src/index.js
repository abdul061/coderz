import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

// Keep links shared before the switch to BrowserRouter working.
const legacyRoute = new URLSearchParams(window.location.search).get('__ghpages_path');
if (legacyRoute?.startsWith('/')) {
  window.history.replaceState(null, '', legacyRoute);
}
if (window.location.hash.startsWith('#/')) {
  window.history.replaceState(null, '', window.location.hash.slice(1));
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
