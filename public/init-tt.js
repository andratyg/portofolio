(function () {
  if (typeof window === 'undefined' || !window.trustedTypes || !window.trustedTypes.createPolicy) {
    return;
  }

  var allow = /^(apis\.google\.com|va\.vercel-scripts\.com|challenges\.cloudflare\.com|([a-z0-9-]+\.)+(firebaseio|googleapis)\.com)$/i;
  var recaptcha = /^(www\.google\.com|www\.gstatic\.com)$/i;
  var badEnc = /%(?:2e|2f|5c)/i;
  var safeCss = {
    '[data-radix-select-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-select-viewport]::-webkit-scrollbar{display:none}': 1,
    '[data-radix-scroll-area-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-scroll-area-viewport]::-webkit-scrollbar{display:none}': 1,
  };

  try {
    window.trustedTypes.createPolicy('default', {
      createHTML: function (s) {
        if (
          typeof s === 'string' &&
          (s === '' || s === '<script></script>' || Object.prototype.hasOwnProperty.call(safeCss, s))
        ) {
          return s;
        }
        throw new TypeError('Blocked raw HTML assignment');
      },
      createScript: function () {
        throw new TypeError('Blocked raw script creation');
      },
      createScriptURL: function (s) {
        if (typeof s !== 'string') {
          throw new TypeError('Blocked untrusted script URL');
        }
        var u = new URL(s, location.origin);
        var sameOrigin = (u.protocol === 'https:' || u.protocol === 'http:') && u.origin === location.origin;
        var trustedHttps =
          u.protocol === 'https:' &&
          u.port === '' &&
          (allow.test(u.hostname) ||
            (recaptcha.test(u.hostname) &&
              u.pathname.indexOf('/recaptcha/') === 0 &&
              !badEnc.test(u.pathname)));
        if (sameOrigin || trustedHttps) {
          return s;
        }
        throw new TypeError('Blocked untrusted script URL');
      },
    });
  } catch (e) {}
})();
