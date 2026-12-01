# Common modules for Melinda UI applications 
[![NPM Version](https://img.shields.io/npm/v/@natlibfi/melinda-ui-commons.svg)](https://npmjs.org/package/@natlibfi/melinda-ui-commons)

Common modules for Melinda UI applications:

[melinda-ui-artikkelit](https://github.com/NatLibFi/melinda-ui-artikkelit)

[melinda-ui-cyrillux](https://github.com/NatLibFi/melinda-ui-cyrillux)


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
| `loginpage.css` | `#loginPage` (`loginpage.hbs`) | Login page template: Layout, Panel (`panel.css`), Accordion (`accordion.css`), Login form (`loginform.css`) |
| `pageNotFound.css` | `pageNotFound.hbs` | 404 page template: Layout, page parts (`page.css`), Link list |

Migration, one application at a time:

1. Replace the navbar and footer partials with the Header and Site footer markup from the component pages
2. Rebuild the home, login and 404 pages from the templates of the same name
3. Check that nothing in the application uses the old ids and classes any more (`#melindaNavbar`, `.navbar-*`,
   `.footer`, `#homePage`, `.services-*`, `#loginPage`)

## License and copyright

Copyright (C) 2015-2026 **University Of Helsinki (The National Library Of Finland)**

This project's source code is licensed under the terms of **MIT** or any later version.

