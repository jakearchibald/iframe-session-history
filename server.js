const express = require('express');
const cookieParser = require('cookie-parser');
const { URL } = require('url');
const app = express();

app.use(cookieParser());

const renderIframe = (name, cookies) => `
  <iframe
    ${name === 'iframe-2' && cookies.sandboxIframe2 ? `sandbox` : ''}
    ${cookies.nameIframes || (name === 'iframe-1' && cookies.nameIframe1) ? `name="${name}"` : ''}
    ${cookies.idIframes ? `id="${name}"` : ''}
    class="${name}"
    src="${cookies.blankIframes ? 'about:blank' : name === 'iframe-2' && cookies.exampleIframe2 ? `https://example.com` : `page.html?${name}-start`}"></iframe>`;

const renderIndexPage = ({
  cookies,
} = {}) => `<!DOCTYPE html>
<html>
  <head>
    <title>Demo</title>
    <meta name="viewport" content="width=device-width, minimum-scale=1">
    <link rel="stylesheet" href="/all.css">
  </head>
  <body>
    <div class="iframes">
      ${cookies.suppressIframe1 ? '' : renderIframe('iframe-1', cookies)}
      <span>${renderIframe('iframe-2', cookies)}</span>
    </div>
    <div class="top-actions">
      <a href="page.html?one">Navigate to same origin page</a> -
      <a href="javascript:'js document'">Navigate to JavaScript URL</a> -
      <a href="https://example.com/">Navigate to cross origin page</a> -
      <a href="#foo">Navigate to hash</a> -
      <form action="page.html?one" method="POST"><button>Navigate via POST</button></form> -
      <form action="/" method="POST"><button>Navigate via POST to /</button></form> -
      <form action="/" method="GET"><button>Navigate via form GET to /</button></form> -
      <button class="push-state">Random pushState</button> -
      <button class="replace-state">Random replaceState</button> -
      <button class="unload-prompt">Add unload prompt</button> -
      <button class="forward">history.forward()</button> -
      <button onclick="location.replace('page.html?one')">Replace with same origin page</button> -
      <button onclick="location.replace('#hash')">Replace with same document page</button> -
      <a href="page.html?one" target="foo">Navigate "foo" target to one</a> -
      <a href="page.html?two" target="foo">Navigate "foo" target to two</a>
    </div>
    <p>Random server number: ${Math.random()}. Cookies: ${Object.entries(cookies).filter(([key, value]) => value).map(([key, value]) => key).join(', ')}</p>
    <p class="random-client">Random client number: </p>
    <p class="origin-client">Client origin: </p>
    <div class="buttons"></div>
    <script src="/client.js"></script>
  </body>
</html>
`;

const renderIframePage = (content) => `<!DOCTYPE html>
<html>
  <head>
    <title>Demo</title>
    <meta name="viewport" content="width=device-width, minimum-scale=1">
    <link rel="stylesheet" href="/all.css">
  </head>
  <body>
    ${content}
    <script>
      document.body.append('(script allowed)');
      self.addUnloadPrompt = () => {
        addEventListener('beforeunload', (event) => {
          console.log('beforeunload');
          event.preventDefault();
          event.returnValue = '';
        });
      };
      self.addUnload = () => {
        addEventListener('unload', (event) => {
          console.log('unload');
        });
      };
      addEventListener('message', (event) => {
        if (event.data.eval) {
          eval(event.data.eval);
        }
      });
    </script>
  </body>
</html>
`;

const triggerDownload = (res) => {
  res.set('Content-Disposition', `attachment; filename="test.txt"`);
  res.set('Content-Type', 'text/plain');
  res.send('This is some content. ENJOY!');
};

const respond204 = (res) => {
  res.status(204).send();
}

app.use((req, res, next) => {
  res.set('Cache-Control', req.cookies.noStore ? 'no-store' : 'no-cache');
  if (req.cookies.sandboxScript) {
    res.set('Content-Security-Policy', 'sandbox allow-scripts');
  }
  next();
});

app.all("/", (req, res) => {
  setTimeout(() => {
    if (req.cookies.triggerDownloadTop) {
      triggerDownload(res);
      return;
    }
    
    if (req.cookies.trigger204Top) {
      respond204(res);
      return;
    }
    
    res.send(renderIndexPage({
      cookies: req.cookies,
    }));
  }, req.cookies.slow ? 3000 : 0);
});

function pageResponse(req, res, additionalContent = '') {
  setTimeout(() => {
    res.status(200).set('Content-Type', 'text/html');
    
    if (req.cookies.slowAfterHeaders) {
      res.write(' ');
    }
    
    setTimeout(() => {
      const url = new URL(req.url, `https://${req.headers.host}`);
      const query = url.search.slice(1);
      if (req.cookies.triggerDownload && query.endsWith('-start')) {
        triggerDownload(res);
        return;
      }
      if (req.cookies.trigger204 && query.endsWith('-start')) {
        respond204(res);
        return;
      }
      res.write(renderIframePage(query + additionalContent));
      res.end();
    }, req.cookies.slowAfterHeaders ? 3000 : 0);
    
    
  }, req.cookies.slow ? 3000 : 0);
}

app.get("/page.html", (req, res) => pageResponse(req, res));
app.post("/page.html", (req, res) => pageResponse(req, res, `
  - POST -
  <button onclick="location.reload()">reload</button>
  <button onclick="history.pushState({}, '', '/foo')">pushState</button>
  <button onclick="history.replaceState({}, '', '/foo')">replaceState</button>
  <button onclick="history.pushState({}, '', location.href)">pushState to same URL</button>
  <a href="#foo">change hash</a>
  <a class="nav-to-current">navigate to current URL</a>
  <script>document.querySelector('.nav-to-current').href = location.href;</script>
  <button onclick="document.open()">document.open()</button>
  <a href="javascript:'hello'">javascript:'hello'</a>
`));

app.use(express.static('public'));

// listen for requests :)
const listener = app.listen(process.env.PORT, () => {
  console.log('Your app is listening on port ' + listener.address().port);
});
