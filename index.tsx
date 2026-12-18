import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

console.log('VP Stager: Module executing...');

const rootElement = document.getElementById('root');
if (!rootElement) {
  console.error('VP Stager: Root element not found!');
  throw new Error("Could not find root element to mount to");
}

console.log('VP Stager: Root element found:', rootElement);

try {
  const root = ReactDOM.createRoot(rootElement);
  console.log('VP Stager: React root created');
  
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
  console.log('VP Stager: Render complete');
} catch (e) {
  console.error('VP Stager: Render error:', e);
  document.body.innerHTML = '<pre style="color: red; padding: 20px;">Error: ' + e.message + '</pre>';
}
