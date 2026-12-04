/*****************************************************************************/
/* TOOLBAR ACTIONS                                                           */
/*****************************************************************************/
/*                                                                           */
/* An action (.toolbar-action, a <button> or a <div>) opens the dropdown     */
/* with the same id ending in 'Dropdown' instead of 'Action'                 */
/* (searchAction -> searchDropdown). An action without a dropdown is an      */
/* instant action: the toolbar leaves it alone and the application handles   */
/* its click.                                                                */
/*                                                                           */
/* The script sets aria-expanded and aria-controls on the actions and        */
/* aria-pressed on the pin buttons. A dropdown closed with its Sulje button  */
/* or Escape returns the focus to its action.                                */
/*                                                                           */
/*****************************************************************************/

import {eventHandled} from './uiUtils.js';

/*****************************************************************************/


export function addToolbarEventListeners(addDropdownOpenedEventListeners) {
  const toolbarActions = getAllToolbarActions();
  const toolbarDropdowns = getAllToolbarDropdowns();
  const dropdownPinButtons = getAllDropdownPinButtons();
  const dropdownCloseButtons = getAllDropdownCloseButtons();

  toolbarActions.forEach(action => {
    addToolbarActionEventListener(action);
  });

  dropdownPinButtons.forEach(button => {
    addDropdownPinButtonEventListener(button);
  });

  dropdownCloseButtons.forEach(button => {
    addDropdownCloseButtonEventListener(button);
  });

  if (addDropdownOpenedEventListeners) {
    // implement event listener for dropdownOpened events in your application:
    // what happens when a dropdown is opened, is a specific element focused perhaps?
    addDropdownOpenedEventListeners(toolbarDropdowns);
  }

  addDismissDropdropwnEventListeners();
}


export function getAllToolbarActions() {
  return document.querySelectorAll('.toolbar-action');
}


export function getAllToolbarDropdowns() {
  return document.querySelectorAll('.toolbar-dropdown');
}


// Closes the dropdowns that are not pinned, for example after the action in a dropdown is done
export function refreshToolbar() {
  hideUnpinnedDropdowns();
}


/*****************************************************************************/


function addToolbarActionEventListener(action) {
  const dropdown = getRelatedDropdown(action);

  // Instant action: no dropdown to open
  if (!dropdown) {
    return;
  }

  action.setAttribute('aria-expanded', 'false');
  action.setAttribute('aria-controls', dropdown.id);

  action.addEventListener('click', event => {
    eventHandled(event);

    if (action.disabled || action.hasAttribute('disabled')) {
      return;
    }

    const dropdownOpenedEvent = new CustomEvent('dropdownOpened');

    isVisible(dropdown)
      ? (hideUnpinnedDropdowns(), hideToolbarDropdown(dropdown))
      : (hideUnpinnedDropdowns(), showToolbarDropdown(dropdown), dropdown.dispatchEvent(dropdownOpenedEvent));
  });

  // A <div> action works with the keyboard too
  if (action.tagName !== 'BUTTON') {
    action.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        eventHandled(event);
        action.click();
      }
    });
  }
}

function addDropdownPinButtonEventListener(button) {
  button.setAttribute('aria-pressed', 'false');

  button.addEventListener('click', event => {
    event.preventDefault();

    const dropdown = button.closest('.toolbar-dropdown');
    const action = getRelatedAction(dropdown);

    isPinned(action)
      ? (unpinAllToolbarDropdowns())
      : (hideAllToolbarDropdowns(), unpinAllToolbarDropdowns(), showToolbarDropdown(dropdown), pinToolbarDropdown(action, dropdown));
  });

}


function addDropdownCloseButtonEventListener(button) {

  button.addEventListener('click', event => {
    event.preventDefault();

    const dropdown = button.closest('.toolbar-dropdown');
    hideUnpinnedDropdowns();
    focusAction(dropdown);
  });

}


function addDismissDropdropwnEventListeners() {

  window.addEventListener('keydown', event => {
    if (event.code !== 'Escape') {
      return;
    }

    const openDropdown = [...getAllToolbarDropdowns()].find(dropdown => isVisible(dropdown) && !isPinned(getRelatedAction(dropdown)));

    if (openDropdown) {
      eventHandled(event);
      hideUnpinnedDropdowns();
      focusAction(openDropdown);
    }
  });

  window.addEventListener('click', event => {
    if (!event.target.closest('.toolbar')) {
      hideUnpinnedDropdowns();
    }
  });
}



/*****************************************************************************/


function getRelatedDropdown(action) {
  const dropdownId = action.id.replace('Action', 'Dropdown');

  return dropdownId === action.id ? null : document.getElementById(dropdownId);
}


function getRelatedAction(dropdown) {
  const actionId = dropdown.id.replace('Dropdown', 'Action');

  return document.getElementById(actionId);
}


// Actions that open a dropdown (instant actions are left out)
function getAllDropdownActions() {
  return [...getAllToolbarActions()].filter(action => getRelatedDropdown(action));
}


function focusAction(dropdown) {
  const action = dropdown && getRelatedAction(dropdown);

  if (action && !isVisible(dropdown)) {
    action.focus();
  }
}


function hideAllToolbarDropdowns() {
  getAllDropdownActions().forEach(action => {
    action.classList.remove('expanded');
    action.setAttribute('aria-expanded', 'false');
  });

  getAllToolbarDropdowns().forEach(dropdown => {
    dropdown.classList.remove('show');
  });

}


function unpinAllToolbarDropdowns() {
  getAllDropdownActions().forEach(action => {
    action.classList.remove('pinned');
  });

  getAllToolbarDropdowns().forEach(dropdown => {
    dropdown.classList.remove('pin');
  });

  getAllDropdownPinButtons().forEach(button => {
    button.setAttribute('aria-pressed', 'false');
  });
}


function hideUnpinnedDropdowns() {
  getAllDropdownActions().forEach(action => {
    if (isPinned(action)) {
      return;
    }

    hideToolbarDropdown(getRelatedDropdown(action));
  });

}


function isPinned(action) {
  return Boolean(action) && action.classList.contains('pinned');
}


function isVisible(dropdown) {
  return dropdown.classList.contains('show');
}


function hideToolbarDropdown(dropdown) {
  const action = getRelatedAction(dropdown);

  if (isPinned(action)) {
    return;
  }

  dropdown.classList.remove('show');
  action.classList.remove('expanded');
  action.setAttribute('aria-expanded', 'false');
}


function showToolbarDropdown(dropdown) {
  dropdown.classList.add('show');

  const action = getRelatedAction(dropdown);
  action.classList.add('expanded');
  action.setAttribute('aria-expanded', 'true');
}


function pinToolbarDropdown(action, dropdown) {
  action.classList.add('pinned');
  dropdown.classList.add('pin');
  dropdown.querySelector('.dropdown-pin')?.setAttribute('aria-pressed', 'true');
}


function getAllDropdownCloseButtons() {
  return document.querySelectorAll('.dropdown-dismiss');
}


function getAllDropdownPinButtons() {
  return document.querySelectorAll('.dropdown-pin');
}
