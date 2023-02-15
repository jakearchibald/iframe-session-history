const cookies = (() => {
  try {
    return document.cookie ? Object.fromEntries(document.cookie.split(/; */).map(c => {
      const [ key, ...v ] = c.split('=');
      return [ key, decodeURIComponent(v.join('=')) ];
    })) : {}
  } catch (err) {
    return {};
  }
})();
const iframes = document.querySelector('.iframes');
const iframe = document.createElement('iframe');
const addedBeforeLoadClass = 'iframe-3';
iframe.className = 'iframe-3';
iframe.src = cookies.blankIframes ? 'about:blank' : `page.html?${addedBeforeLoadClass}-start`;
if (cookies.nameIframes) {
  iframe.name = 'iframe-3';
}
if (cookies.idIframes) {
  iframe.id = 'iframe-3';
}
iframes.append(iframe);

document.querySelector('.random-client').append(Math.random().toString() + '.');
document.querySelector('.origin-client').append(origin + '.');


const formNavigation = `
  const form = document.createElement('form');
  form.action = 'page.html?post';
  form.method = 'POST';
  document.body.append(form);
  form.submit();
`;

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
    [`Navigate to 'one' via location object`]() {
      document.querySelector(`.${className}`).contentWindow.location.href = `page.html?one`;
    },
    [`Navigate to 'two' via location object`]() {
      document.querySelector(`.${className}`).contentWindow.location.href = `page.html?two`;
    },
    [`Navigate to '#foo'`]() {
      const url = new URL(document.querySelector(`.${className}`).contentWindow.location.href);
      url.hash = 'foo';
      document.querySelector(`.${className}`).src = url.href;
    },
    [`Navigate to '#bar'`]() {
      const url = new URL(document.querySelector(`.${className}`).contentWindow.location.href);
      url.hash = 'bar';
      document.querySelector(`.${className}`).src = url.href;
    },
    [`Replace to 'one'`]() {
      document.querySelector(`.${className}`).contentWindow.location.replace(`page.html?one`);
    },
    [`Replace to '#foo'`]() {
      const url = new URL(document.querySelector(`.${className}`).contentWindow.location.href);
      url.hash = 'foo';
      document.querySelector(`.${className}`).contentWindow.location.replace(url.href);
    },
    [`Navigate via POST`]() {
      try {
        const doc = document.querySelector(`.${className}`).contentDocument;
        const form = document.createElement('form');
        form.action = 'page.html?post';
        form.method = 'POST';
        doc.body.append(form);
        form.submit();
      } catch (err) {
        document.querySelector(`.${className}`).contentWindow.postMessage({ eval: formNavigation }, '*');  
      }
    },
    [`Navigate to example.com`]() {
      document.querySelector(`.${className}`).src = `https://example.com/`;
    },
    [`Navigate to javascript:'hello'`]() {
      document.querySelector(`.${className}`).src = `javascript:'hello'`;
    },
    [`Navigate to about:blank`]() {
      document.querySelector(`.${className}`).src = `about:blank`;
    },
    [`Set srcdoc to Math.random()`]() {
      document.querySelector(`.${className}`).srcdoc = Math.random();
    },
    [`Add beforeunload prompt`]() {
      document.querySelector(`.${className}`).contentWindow.postMessage({ eval: 'addUnloadPrompt()' }, '*');
    },
    [`Add unload listener`]() {
      document.querySelector(`.${className}`).contentWindow.postMessage({ eval: 'addUnload()' }, '*');
    },
    [`Call history.go(-2)`]() {
      document.querySelector(`.${className}`).contentWindow.postMessage({ eval: 'history.go(-2)' }, '*');
    },
    [`Call location.reload()`]() {
      document.querySelector(`.${className}`).contentWindow.postMessage({ eval: 'location.reload()' }, '*');
    },
    [`Add sandbox attr`]() {
      document.querySelector(`.${className}`).setAttribute('sandbox', '');
    },
    [`Append 'hi'`]() {
      document.querySelector(`.${className}`).contentDocument.body.append('hi');
    },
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

const cookieButtons = [
  ['suppressIframe1', `Don't serve iframe1`],
  ['nameIframes', `Give iframes name attr`],
  ['nameIframe1', `Give iframe1 name attr`],
  ['sandboxIframe2', `Give iframe2 sandbox attr`],
  ['exampleIframe2', `Start iframe2 on example.com`],
  ['idIframes', `Give iframes id attr`],
  ['blankIframes', `Start iframes on about:blank`],
  ['noStore', `Give all responses no-store`],
  ['slow', `Slow all responses`],
  ['slowAfterHeaders', `Slow all responses after headers`],
  ['triggerDownload', `Make iframe initial response trigger download`],
  ['triggerDownloadTop', `Make top-level page response trigger download`],
  ['trigger204', `Make iframe initial response 204`],
  ['trigger204Top', `Make top-level page response 204`],
  ['sandboxScript', `Give all responses Content-Security-Policy: sandbox allow-scripts`]
];

addButtons('Cookies', {
  ...Object.fromEntries(
    cookieButtons.map(([cookieName, title]) => [`Set cookie: ${title}`, () => document.cookie = `${cookieName}=1`])
  ),
  'Unset all'() {
    for (const [cookieName] of cookieButtons) {
      document.cookie = `${cookieName}=`;
    }
  }
}, 6);

document.querySelector('.push-state').onclick = () => {
  history.pushState({ foo: Math.random() }, 'Whatever');
};

document.querySelector('.replace-state').onclick = () => {
  history.replaceState({ foo: Math.random() }, 'Whatever');
};

document.querySelector('.unload-prompt').onclick = () => {
  addEventListener('beforeunload', (event) => {
    console.log('beforeunload');
    event.preventDefault();
    event.returnValue = '';
  });
};

document.querySelector('.forward').onclick = () => {
  history.forward();
};