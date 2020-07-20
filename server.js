const express = require('express');
const cookieParser = require('cookie-parser');
const app = express();

app.use(cookieParser());

const renderIndexPage = ({
  suppressIframe1,
  nameIframes,
  noStore,
} = {}) => `<!DOCTYPE html>
<html>
  <head>
    <title>Demo</title>
    <meta name="viewport" content="width=device-width, minimum-scale=1">
    <link rel="stylesheet" href="/all.css">
  </head>
  <body>
    <div class="iframes">
      ${suppressIframe1 ? '' : `<iframe ${nameIframes ? `name="iframe-1"` : ''} class="iframe-1" src="page.html?iframe-1-start"></iframe>`}
      <iframe ${nameIframes ? `name="iframe-2"` : ''} class="iframe-2" src="page.html?iframe-2-start"></iframe>  
    </div>
    <p><a href="page.html?one">Navigate to same origin page</a> - <a href="https://example.com/">Navigate to cross origin page</a></p>
    <p>Random server number: ${Math.random()}. suppressIframe1: ${suppressIframe1}, nameIframes: ${nameIframes}, noStore: ${noStore}</p>
    <p class="random-client">Random client number: </p>
    <div class="buttons"></div>
    <script src="/client.js"></script>
  </body>
</html>
`;

app.use((req, res, next) => {
  res.set('Cache-Control', req.cookies.noStore ? 'no-store' : 'no-cache');
  next();
});

app.get("/", (req, res) => {
  res.send(renderIndexPage({
    suppressIframe1: !!req.cookies.suppressIframe1,
    nameIframes: !!req.cookies.nameIframes,
    noStore: !!req.cookies.noStore,
  }));
});

app.use(express.static('public'));

// listen for requests :)
const listener = app.listen(process.env.PORT, () => {
  console.log('Your app is listening on port ' + listener.address().port);
});
