import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '../App';

// Capture all console output for debugging
const originalLog = console.log;
const originalError = console.error;
const originalWarn = console.warn;
const logs: string[] = [];

console.log = (...args) => { logs.push('[LOG] ' + args.join(' ')); originalLog(...args); };
console.error = (...args) => { logs.push('[ERROR] ' + args.join(' ')); originalError(...args); };
console.warn = (...args) => { logs.push('[WARN] ' + args.join(' ')); originalWarn(...args); };

(window as any).__VP_LOGS__ = logs;

console.log('VP Stager: main.tsx executing...');

const rootElement = document.getElementById('root');
if (!rootElement) {
  console.error('VP Stager: Root element not found!');
  document.body.innerHTML = '<div style="color: red; padding: 20px; font-family: monospace;">Error: Root element not found</div>';
  throw new Error("Could not find root element to mount to");
}

console.log('VP Stager: Root element found:', rootElement);

try {
  const root = ReactDOM.createRoot(rootElement);
  console.log('VP Stager: React root created');
  
  // Add a persistent test element
  const testDiv = document.createElement('div');
  testDiv.id = 'vp-test';
  testDiv.style.cssText = 'color: white; padding: 20px; background: #1a1a2e; position: fixed; top: 10px; right: 10px; z-index: 9999; font-family: monospace;';
  testDiv.textContent = 'VP Stager: React mounted!';
  document.body.appendChild(testDiv);
  console.log('VP Stager: Test element added to body');
  
  // Wrap App with logging
  const AppWithLogging = () => {
    console.log('VP Stager: App component rendering...');
    const result = <App />;
    console.log('VP Stager: App component rendered:', result);
    return result;
  };
  
  root.render(
    <React.StrictMode>
      <AppWithLogging />
    </React.StrictMode>
  );
  console.log('VP Stager: App render complete');
  
} catch (e) {
  console.error('VP Stager: Render error:', e);
  document.body.innerHTML = '<div style="color: red; padding: 20px; font-family: monospace;">Render Error: ' + e.message + '<br><pre>' + e.stack + '</pre></div>';
}

document.addEventListener('DOMContentLoaded', () => {
  console.log('VP Stager: DOMContentLoaded fired');
});
