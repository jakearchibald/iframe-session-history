const cookies = document.cookie ? Object.fromEntries(document.cookie.split(/; */).map(c => {
  const [ key, ...v ] = c.split('=');
  return [ key, decodeURIComponent(v.join('=')) ];
})) : {};
const iframes = document.querySelector('.iframes');
const iframe = document.createElement('iframe');
const addedBeforeLoadClass = 'iframe-3';
iframe.className = 'iframe-3';
iframe.src = `page.html?${addedBeforeLoadClass}-start`;
if (cookies.nameIframes) {
  iframe.name = 'iframe-3';
}
if (cookies.idIframes) {
  iframe.id = 'iframe-3';
}
iframes.append(iframe);

document.querySelector('.random-client').append(Math.random().toString() + '.');

function iframeActions(className) {
  const existingIframe = document.querySelector(`.${className}`);

  return {
    [`Add`]() {
      if (existingIframe) {
        iframes.append(existingIframe);
        return;
      }
      const iframe = document.createElement('iframe');
      iframe.className = className;
      iframe.src = `page.html?${className}-start`;
      if (cookies.nameIframes) {
        iframe.name = className;
      }
      if (cookies.idIframes) {
        iframe.id = className;
      }
      iframes.append(iframe);
    },
    [`Remove`]() {
      document.querySelector(`.${className}`).remove();
    },
    [`Navigate to 'one'`]() {
      document.querySelector(`.${className}`).src = `page.html?one`;
    },
    [`Navigate to 'two'`]() {
      document.querySelector(`.${className}`).src = `page.html?two`;
    },
    [`Navigate to example.com`]() {
      document.querySelector(`.${className}`).src = `https://example.com/`;
    },
    [`Add unload prompt`]() {
      document.querySelector(`.${className}`).contentWindow.addUnloadPrompt();
    }
  }
}

function addButtons(title, buttons, column) {
  const div = document.createElement('div');
  div.textContent = title;
  div.style.gridColumnStart = column;
  
  document.querySelector('.buttons').append(
    div,
    ...Object.entries(buttons).map(([text, click]) => {
      const btn = document.createElement('button');
      btn.textContent = text;
      btn.onclick = click;
      btn.style.gridColumnStart = column;
      return btn;
    })
  );
}

addButtons('iframe-1', iframeActions('iframe-1'), 1);
addButtons('iframe-2', iframeActions('iframe-2'), 2);
addButtons('iframe-3', iframeActions(addedBeforeLoadClass), 3);
addButtons('iframe-4', iframeActions('iframe-4'), 4);
addButtons('Multi', {
  [`Navigate all to 'one'`]() {
    for (const iframe of document.querySelectorAll('iframe')) {
      iframe.src = `page.html?one`;
    }
  },
  [`Navigate all to 'two'`]() {
    for (const iframe of document.querySelectorAll('iframe')) {
      iframe.src = `page.html?two`;
    }
  },
  [`Navigate all to '#foo'`]() {
    for (const iframe of document.querySelectorAll('iframe')) {
      iframe.src = new URL('#foo', iframe.src);
    }
  },
}, 5)

const cookies = [
  ['suppressIframe1', ``]
];

addButtons('Cookies', {
  'Set suppressIframe1'() {
    document.cookie = 'suppressIframe1=1';
  },
  'Set nameIframes'() {
    document.cookie = 'nameIframes=1';
  },
  'Set nameIframe1'() {
    document.cookie = 'nameIframe1=1';
  },
  'Set sandboxIframe2'() {
    document.cookie = 'sandboxIframe2=1';
  },
  'Set idIframes'() {
    document.cookie = 'idIframes=1';
  },
  'Set noStore'() {
    document.cookie = 'noStore=1';
  },
  'Set setUnload'() {
    document.cookie = 'setUnload=1';
  },
  'Set slow'() {
    document.cookie = 'slow=1';
  },
  'Set iframe'() {
    
  },
  'Unset all'() {
    document.cookie = 'nameIframes=';
    document.cookie = 'nameIframe1=';
    document.cookie = 'sandboxIframe2=';
    document.cookie = 'idIframes=';
    document.cookie = 'suppressIframe1=';
    document.cookie = 'noStore=';
    document.cookie = 'setUnload=';
    document.cookie = 'slow=';
  }
}, 6);

document.querySelector('.push-state').onclick = () => {
  history.pushState({ foo: Math.random() }, 'Whatever');
};

document.querySelector('.unload-prompt').onclick = () => {
  addEventListener('beforeunload', (event) => {
    console.log('beforeunload');
    event.preventDefault();
    event.returnValue = '';
  });
};

if (cookies.setUnload) {
  window.onunload = () => console.log('unload');
}