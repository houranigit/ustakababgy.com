# Square Order Page Setup

The custom views are hosted by GitHub Pages:

- Header: `https://houranigit.github.io/ustakababgy.com/embeds/order-header.html`
- Footer: `https://houranigit.github.io/ustakababgy.com/embeds/order-footer.html`

## 1. Header embed section

Add an **Embed code** section immediately before the Square order/menu section and paste:

```html
<style>
  .usta-order-header-frame{display:block;width:100%;height:108px;border:0;background:#0b0a09}
  @media(max-width:620px){.usta-order-header-frame{height:88px}}
</style>
<iframe
  class="usta-order-header-frame"
  src="https://houranigit.github.io/ustakababgy.com/embeds/order-header.html"
  title="Usta Kababgy order navigation"
  scrolling="no"
></iframe>
```

## 2. Footer embed section

Add another **Embed code** section immediately after the Square order/menu section and paste:

```html
<style>
  .usta-order-footer-frame{display:block;width:100%;height:500px;border:0;background:#0b0a09}
  @media(max-width:620px){.usta-order-footer-frame{height:724px}}
</style>
<iframe
  class="usta-order-footer-frame"
  src="https://houranigit.github.io/ustakababgy.com/embeds/order-footer.html"
  title="Usta Kababgy footer"
  scrolling="no"
  loading="lazy"
></iframe>
```

## 3. Square Tracking Tools code

Replace the existing homepage hide-header/footer code with the code below. Square only accepts `script`, `noscript`, and `meta` as root tags here, so the CSS is created by JavaScript.

```html
<script>
(function(){
  const p=location.pathname.replace(/\/+$/,"");
  const h=p==="",o=p==="/s/order";
  if(!h&&!o)return;
  document.documentElement.classList.add(h?"usta-custom-home":"usta-order-page");
  const s=document.createElement("style");
  s.textContent=`
html.usta-custom-home header,html.usta-custom-home footer,
html.usta-order-page header,html.usta-order-page footer{display:none!important}
html.usta-custom-home body,html.usta-order-page body{margin:0!important}
html.usta-custom-home .container--flush-horizontal,
html.usta-order-page .container--flush-horizontal{padding-top:0!important;padding-bottom:0!important}
html.usta-custom-home .custom-code-container,
html.usta-custom-home .frame-container,
html.usta-custom-home iframe.iframe{height:100vh!important;height:100dvh!important;min-height:0!important}
html.usta-custom-home iframe.iframe,
html.usta-order-page iframe.iframe{display:block!important;border:0!important}
html.usta-custom-home body>iframe.CybotCookiebotHiddenIframe,
html.usta-order-page body>iframe.CybotCookiebotHiddenIframe{display:none!important;width:0!important;height:0!important}`;
  document.head.appendChild(s);
  if(o)window.addEventListener("message",e=>{
    if(e.origin!=="https://houranigit.github.io"||!e.data||e.data.source!=="usta-order-shell")return;
    const q=e.data.action==="open-cart"?'button[aria-label="Cart icon"]':e.data.action==="open-account"?'button[aria-label="Customer account"]':"";
    const b=q&&document.querySelector(q);if(b)b.click();
  });
})();
</script>
```

Choose **End of body** for the Tracking Tools placement, save, and republish the Square site.

The Square item list, pickup/location switcher, checkout, and cart remain native. Only Square's outer header and footer are hidden on `/s/order`.

## Homepage section links

The Square homepage embeds the GitHub Pages homepage across origins. Add this as a separate **head** entry in Square **Settings → Tracking Tools**, then publish. It lets direct links such as `https://www.ustakababgy.com/#locations` reach the matching section and keeps the public address in sync as visitors use the homepage navigation.

```html
<script>
(() => {
  const homepageOrigin = "https://houranigit.github.io";
  const sections = ["#home", "#favorites", "#story", "#locations"];
  let homepage;

  function sendSection() {
    const hash = window.location.hash || "#home";
    if (window.location.pathname === "/" && homepage && sections.includes(hash)) {
      homepage.postMessage({ type: "usta-home-section", hash }, homepageOrigin);
    }
  }

  window.addEventListener("message", ({ origin, source, data }) => {
    if (window.location.pathname !== "/" || origin !== homepageOrigin || source?.top !== window) return;

    if (data?.type === "usta-home-ready") {
      homepage = source;
      if (window.location.hash) sendSection();
    } else if (source === homepage && data?.type === "usta-home-section" && sections.includes(data.hash)) {
      window.history.replaceState(window.history.state, "", data.hash);
    }
  });

  window.addEventListener("hashchange", sendSection);
})();
</script>
```
