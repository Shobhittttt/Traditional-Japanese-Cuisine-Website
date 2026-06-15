// Vercel Speed Insights - Standalone implementation
// Based on @vercel/speed-insights v2.0.0

(function() {
  'use strict';
  
  const name = '@vercel/speed-insights';
  const version = '2.0.0';
  
  // Initialize the queue for events
  function initQueue() {
    if (window.si) return;
    window.si = function(...params) {
      window.siq = window.siq || [];
      window.siq.push(params);
    };
  }
  
  // Check if we're in a browser environment
  function isBrowser() {
    return typeof window !== 'undefined';
  }
  
  // Detect environment (development or production)
  function detectEnvironment() {
    try {
      const env = process.env.NODE_ENV;
      if (env === 'development' || env === 'test') {
        return 'development';
      }
    } catch {
      // If process is not available, we're in browser production
    }
    return 'production';
  }
  
  function isDevelopment() {
    return detectEnvironment() === 'development';
  }
  
  // Make URLs absolute
  function makeAbsolute(url) {
    return url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/') 
      ? url 
      : `/${url}`;
  }
  
  // Get the script source based on environment
  function getScriptSrc(props) {
    if (props.scriptSrc) {
      return makeAbsolute(props.scriptSrc);
    }
    if (isDevelopment()) {
      return 'https://va.vercel-scripts.com/v1/speed-insights/script.debug.js';
    }
    if (props.dsn) {
      return 'https://va.vercel-scripts.com/v1/speed-insights/script.js';
    }
    if (props.basePath) {
      return makeAbsolute(`${props.basePath}/speed-insights/script.js`);
    }
    return '/_vercel/speed-insights/script.js';
  }
  
  // Load properties and build dataset
  function loadProps(explicitProps, confString) {
    let props = explicitProps;
    if (confString) {
      try {
        const conf = JSON.parse(confString);
        props = {
          ...conf?.speedInsights,
          ...explicitProps
        };
      } catch {
        // Failed to parse config string, use explicit props only
      }
    }
    
    const dataset = {
      sdkn: name + (props.framework ? `/${props.framework}` : ''),
      sdkv: version
    };
    
    if (props.sampleRate) {
      dataset.sampleRate = props.sampleRate.toString();
    }
    if (props.route) {
      dataset.route = props.route;
    }
    if (isDevelopment() && props.debug === false) {
      dataset.debug = 'false';
    }
    if (props.dsn) {
      dataset.dsn = props.dsn;
    }
    if (props.endpoint) {
      dataset.endpoint = makeAbsolute(props.endpoint);
    } else if (props.basePath) {
      dataset.endpoint = makeAbsolute(`${props.basePath}/speed-insights/vitals`);
    }
    
    return {
      src: getScriptSrc(props),
      beforeSend: props.beforeSend,
      dataset
    };
  }
  
  // Main injection function
  function injectSpeedInsights(props = {}, confString) {
    if (!isBrowser() || props.route === null) return null;
    
    initQueue();
    
    const { beforeSend, src, dataset } = loadProps(props, confString);
    
    // Check if script is already loaded
    if (document.head.querySelector(`script[src*="${src}"]`)) return null;
    
    // Set beforeSend callback if provided
    if (beforeSend) {
      window.si?.('beforeSend', beforeSend);
    }
    
    // Create and configure script element
    const script = document.createElement('script');
    script.src = src;
    script.defer = true;
    
    // Add dataset attributes
    for (const [key, value] of Object.entries(dataset)) {
      script.dataset[key] = value;
    }
    
    // Error handler
    script.onerror = () => {
      console.log(
        `[Vercel Speed Insights] Failed to load script from ${src}. Please check if any content blockers are enabled and try again.`
      );
    };
    
    // Append script to head
    document.head.appendChild(script);
    
    return {
      setRoute: (route) => {
        script.dataset.route = route ?? undefined;
      }
    };
  }
  
  // Export to global scope
  window.vercelSpeedInsights = {
    injectSpeedInsights
  };
  
  // Auto-initialize Speed Insights when document is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      injectSpeedInsights();
    });
  } else {
    // DOM is already ready
    injectSpeedInsights();
  }
})();
