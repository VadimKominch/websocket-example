// Polyfills for browser compatibility
// Fix for 'global is not defined' error with @stomp/stompjs

// Define global as window for browser environment
(window as any).global = window;

// Ensure globalThis is available
if (typeof globalThis === 'undefined') {
  (window as any).globalThis = window;
}

// Ensure process is defined (sometimes needed by Node.js libraries)
if (typeof (window as any).process === 'undefined') {
  (window as any).process = {
    env: {},
    nextTick: (fn: Function) => setTimeout(fn, 0),
    version: '',
    versions: {},
    platform: 'browser'
  };
}
