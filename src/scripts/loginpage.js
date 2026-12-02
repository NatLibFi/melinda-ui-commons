//****************************************************************************//
//                                                                            //
// DEPRECATED                                                                 //
//                                                                            //
// The script of the old login page (loginpage.hbs, loginpage.css). It shows  //
// the tab contents with display: flex, which lays out the instruction        //
// accordions of the Login page template in a row: do not use it with the     //
// template. Use panelTabs.js, accordion.js and form.js                       //
// (addPasswordVisibilityEventListeners) in the application instead, as the   //
// Login page template of melinda-ui-design does. See "Deprecated             //
// stylesheets" in the README. Removed with loginpage.css in the next major   //
// version.                                                                   //
//                                                                            //
//****************************************************************************//
//                                                                            //
// Functions for loginpage UI elements                                        //
//                                                                            //
//****************************************************************************//

import {addToggleAccordionEventListeners, getAllAccordions, toggleAccordion} from './accordion.js';
import {addPasswordVisibilityEventListeners} from './form.js';
import {
  addTabsEventListeners, clearAllTabSelections, hideAllPanelContents,
  inactivateAllTabs, selectTab
} from './panelTabs.js';
import {eventHandled} from './uiUtils.js';


window.addEventListener('load', (event) => {
  eventHandled(event);

  initializeLoginpage();
});


function initializeLoginpage() {
  const fillFormTab = document.getElementById('panelTabFillForm');
  const loginForm = document.getElementById('loginForm');
  const formContent = document.getElementById('panelContentForm');
  const instructionsContent = document.getElementById('panelContentInstructions');
  const passwordFormField = document.getElementById('passwordFormField');

  addPasswordVisibilityEventListeners(passwordFormField);
  addToggleInstructionAccordionEventListeners();

  addTabsEventListeners(activateTab);
  clearAllTabSelections();

  selectTab(fillFormTab);
  activateTab(fillFormTab)

  function activateTab(tab) {
    inactivateAllTabs(inactivateTab);

    if (tab.id === 'panelTabFillForm') {
      formContent.style.display = 'flex'
    }

    if (tab.id === 'panelTabReadInstructions') {
      instructionsContent.style.display = 'flex';
      loginForm.reset();
    }

  }

  function inactivateTab(tab) {
    // no tab specific functions, just hide all panel contents
    if (tab.id === 'panelTabFillForm' || tab.id === 'panelTabReadInstructions') {
      hideAllPanelContents();
    }

  }

  function addToggleInstructionAccordionEventListeners() {
    const instructionsAccordions = getAllAccordions(instructionsContent);
    addToggleAccordionEventListeners(instructionsAccordions);
  }

}

