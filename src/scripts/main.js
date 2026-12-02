//****************************************************************************//
//                                                                            //
// main.js: the scripts every page loads                                      //
//                                                                            //
//****************************************************************************//
//
// These modules add their behaviour (or their functions) to every page that
// loads main.js. The component scripts below are not imported here: they do
// nothing until the application initializes them, so import them where the
// component is used (see "Component scripts" in the README):
//
//    menu.js        initializeMenus()          Header menus (header.css, menu.css)
//    recordCard.js  setRecordCard(), ...       Record card (recordCard.css)
//    carousel.js    initializeCarousels()      Carousel (carousel.css)
//    table.js       initializeTables()         Sortable table (table.css)
//    codeblock.js   initializeCodeblocks()     Code block (codeblock.css)
//
//    import {initializeMenus} from '/shared/scripts/menu.js';
//    document.addEventListener('DOMContentLoaded', () => initializeMenus());
//
//----------------------------------------------------------------------------//

import './accordion.js';
import './combobox.js'
import './common.js';
import './form.js';
import './uiUtils.js';
import './elements.js';
import './progressbar.js';
import './slider.js';
import './snackbar.js';
import './marcRecordUi.js';
import './panelTabs.js';
import './toolbar.js';
