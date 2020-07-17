const iframes = document.querySelector('.iframes');
const iframe = document.createElement('iframe');
const addedBeforeLoadClass = 'iframe-3';
iframe.className = 'iframe-3';
iframe.src = `page.html?${addedBeforeLoadClass}-start`;
iframes.append(iframe);

function iframeActions(className) {
  const existingIframe = document.querySelector(`.${className}`);

  return {
    [`Add ${className}`]() {
      if (existingIframe) {
        iframes.append(existingIframe);
        return;
      }
      const iframe = document.createElement('iframe');
      iframe.className = className;
      iframe.src = `page.html?${className}-start`;
      iframes.append(iframe);
    },
    [`Remove ${className}`]() {
      document.querySelector(`.${className}`).remove();
    },
    [`Navigate ${className} to 'one'`]() {
      document.querySelector(`.${className}`).src = `page.html?one`;
    },
    [`Navigate ${className} to 'two'`]() {
      document.querySelector(`.${className}`).src = `page.html?two`;
    },
    [`Navigate ${className} to example.com`]() {
      document.querySelector(`.${className}`).src = `https://example.com/`;
    },
  }
}

function addButtons(buttons, column) {
  document.querySelector('.buttons').append(
    ...Object.entries(buttons).map(([text, click]) => {
      const btn = document.createElement('button');
      btn.textContent = text;
      btn.onclick = click;
      btn.style.gridColumnStart = column;
      return btn;
    })
  );
}

addButtons(iframeActions('iframe-1'), 1);
addButtons(iframeActions('iframe-2'), 2);
addButtons(iframeActions(addedBeforeLoadClass), 3);
addButtons(iframeActions('iframe-4'), 4);
//addButtons(iframeActions('iframe-5'), 5);
addButtons({
  'Set suppress-first-iframe cookie'() {
    document.cookie = 'suppressFirstIframe=1';
  },
  'Unset suppress-first-iframe cookie'() {
    document.cookie = 'suppressFirstIframe=';
  },
  'Set name-iframes cookie'() {
    document.cookie = 'nameIframes=1';
  },
  'Unset name-iframes cookie'() {
    document.cookie = 'nameIframes=';
  },
  'Clear cookies'() {
    document.cookie = 'nameIframes=';
    document.cookie = 'suppressFirstIframe=';
  }
}, 5);