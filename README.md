# Common modules for Melinda UI applications 
[![NPM Version](https://img.shields.io/npm/v/@natlibfi/melinda-ui-commons.svg)](https://npmjs.org/package/@natlibfi/melinda-ui-commons)

Common modules for Melinda UI applications:

[melinda-ui-artikkelit](https://github.com/NatLibFi/melinda-ui-artikkelit)

[melinda-ui-cyrillux](https://github.com/NatLibFi/melinda-ui-cyrillux)


## Icons: Font Awesome

The components use Font Awesome 6 Pro icons only (no Google Material icons). The application loads Font Awesome
**as web fonts**: the Font Awesome CSS, or a kit set to Web Fonts. Icons drawn by the component styles (select and
combobox arrows, accordion +/-, checkbox tick, password visibility, toolbar) use the Font Awesome font variables
(`font: var(--fa-font-light)`), which an SVG kit does not provide. Font Awesome Pro is licensed: it is not part of
this package.

In the markup, write icons as `<i class="fa-light fa-NAME" aria-hidden="true"></i>` (M and larger Light, S and
smaller Regular, see `icon.css`). Icons drawn by the styles need only an empty `<span aria-hidden="true"></span>`;
older markup with `<span class="material-icons">` still works for them. Medium icon links take their icon weight from
the style: Light in the Kansalliskirjasto style, Regular in the Melinda style (`--style-icon-link-m-weight`).

## Component scripts

`scripts/main.js` is loaded on every page (`<script type="module" src="/shared/scripts/main.js">`). The scripts of
these components are not imported by `main.js`, because they do nothing until the application initializes them.
Import them in the application where the component is used:

| Script | Functions | Component |
| --- | --- | --- |
| `menu.js` | `initializeMenus(root)` | Header menus (`header.css`, `menu.css`) |
| `recordCard.js` | `setRecordCard(card, {title, note, record, settings})`, `initializeRecordCards(root)` | Record card (`recordCard.css`) |
| `carousel.js` | `initializeCarousels(root)` | Carousel (`carousel.css`) |
| `table.js` | `initializeTables(root)`, `sortTable(table, column, order)` | Sortable table (`table.css`) |
| `codeblock.js` | `initializeCodeblocks(root)`, `setCodeblockCode(codeblock, text)` | Code block (`codeblock.css`) |

```js
import {initializeMenus} from '/shared/scripts/menu.js';

document.addEventListener('DOMContentLoaded', () => initializeMenus());
```

## Deprecated stylesheets

These stylesheets style the old Melinda page parts. They are still imported by `main.css`, so that the
applications keep working, but they are removed in the next major version. Move the markup over to the design
system components, documented with examples in Kansalliskirjasto UI Design
([melinda-ui-design](https://github.com/NatLibFi/melinda-ui-design)):

| Deprecated | Old markup | Use instead |
| --- | --- | --- |
| `navbar.css` | `#melindaNavbar`, `.navbar-*` (`partials/navbar.hbs`) | Header (`header.css`) and Menu (`menu.css`) |
| `footer.css` | `.footer` (`partials/footer.hbs`) | Site footer (`siteFooter.css`) |
| `homepage.css` | `#homePage`, `.services-*` (`homepage.hbs`) | Services landing page template: Layout (`layout.css`), Link list (`linkList.css`), Contact card (`contactCard.css`) |
| `loginpage.css`, `scripts/loginpage.js` | `#loginPage` (`loginpage.hbs`) | Login page template: Layout, Panel (`panel.css`), Accordion (`accordion.css`), Login form (`loginform.css`); tabs with `panelTabs.js`, password visibility with `addPasswordVisibilityEventListeners()` of `form.js` |
| `pageNotFound.css` | `#pageNotFound` (`pageNotFound.hbs`) | 404 page template: Layout, page parts (`page.css`), Link list |

Migration, one application at a time:

1. Replace the navbar and footer partials with the Header and Site footer markup from the component pages
2. Rebuild the home, login and 404 pages from the templates of the same name
3. Check that nothing in the application uses the old ids and classes any more (`#melindaNavbar`, `.navbar-*`,
   `.footer`, `#homePage`, `.services-*`, `#loginPage`)

## License and copyright

Copyright (C) 2015-2026 **University Of Helsinki (The National Library Of Finland)**

This project's source code is licensed under the terms of **MIT** or any later version.

