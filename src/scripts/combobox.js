//---------------------------------------------------------------------------//
// Combobox                                                                  //
// - creates a combobox element and the functionalities                      //
//                                                                           //
// An option is {header, value, content, searchTerms}:                       //
// - header: the option text, shown in the input when selected               //
// - content: optional text under the header                                 //
// - searchTerms: optional array of other names the option is found with.    //
//   They are not shown, except the ones that match the search, under the    //
//   header ("Myös: ..."), so the user sees why the option was found         //
//                                                                           //
// Accessibility: the WAI-ARIA combobox pattern (APG, list autocomplete)     //
// - input: role combobox, aria-autocomplete list, aria-expanded,            //
//   aria-controls (the listbox), named by its label                         //
// - options list: role listbox; options: role option, aria-selected         //
// - the focus stays in the input: arrow up and down move the active option  //
//   (aria-activedescendant), Enter selects it, Escape closes the list       //
// - the number of matches is told in a polite live region after typing      //
//---------------------------------------------------------------------------//

import {getAllDescendants} from './elements.js';
import {eventHandled} from './uiUtils.js';


export function createCombobox({comboboxId, comboboxOptions = [], comboboxSelectedValue = undefined}) {

  if (!comboboxId) {
    console.log(`Function 'createCombobox' is missing an obligatory parameter: comboboxId`);
    return;
  }

  const combobox = document.getElementById(comboboxId);
  const input = document.querySelector(`#${comboboxId} input`);
  const select = document.querySelector(`#${comboboxId} select`);
  const inputWrapper = document.querySelector(`#${comboboxId} .input-wrapper`);
  const customWrapper = document.querySelector(`#${comboboxId} .custom-wrapper`);
  const allComboboxes = document.querySelectorAll('.combobox');
  const listboxId = `${comboboxId}-listbox`;
  const liveRegion = document.createElement('div');
  let announceTimeout;

  setUpAria();
  createComboboxElements();
  addComboboxListeners();


  //-----------------------------------------------------------------------------------
  // Main functions for creating combobox

  function createComboboxElements() {
    updateComboboxOptions();
    createHiddenOptions();
    createVisibleOptions();
    setInitialSelectedOption();
  }

  function addComboboxListeners() {
    addInputWrapperListeners();
    addCustomWrapperListeners();
    addEscapeListener();
    addWindowListeners();
  }


  //--------------------------------------------------------
  // Accessibility: roles and properties that do not change

  function setUpAria() {
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-controls', listboxId);

    // The label names the input (by its for attribute, or by aria-labelledby when the label has no for) and the listbox
    const label = combobox.querySelector('.label-wrapper label');
    if (label) {
      label.id ||= `${comboboxId}-label`;

      if (!input.id || label.htmlFor !== input.id) {
        input.setAttribute('aria-labelledby', label.id);
      }
    }

    // The hidden select only holds the value for the form
    select.setAttribute('aria-hidden', 'true');
    select.tabIndex = -1;

    // The arrow button is for the mouse: the keyboard opens the list with arrow down
    const button = inputWrapper.querySelector('button');
    if (button) {
      button.tabIndex = -1;
      button.type = 'button';
      if (!button.hasAttribute('aria-label')) {
        button.setAttribute('aria-label', 'Näytä vaihtoehdot');
      }
    }

    liveRegion.classList.add('visually-hidden');
    liveRegion.setAttribute('role', 'status');
    liveRegion.setAttribute('aria-live', 'polite');
    combobox.append(liveRegion);
  }

  // The number of matches, told after the user stops typing for a moment
  function announce(text) {
    clearTimeout(announceTimeout);
    announceTimeout = setTimeout(() => {
      liveRegion.textContent = text;
    }, 500);
  }


  //--------------------------------------------------------
  // Helper functions for functions createComboboxElements and addComboboxListeners

  function updateComboboxOptions() {
    [...select.options].forEach(selectOption => {

      if (isDuplicate(selectOption.value)) {
        return;
      }

      const newComboboxOption = {header: selectOption.innerText, value: selectOption.value};
      comboboxOptions.push(newComboboxOption)

    })

    select.replaceChildren();

    function isDuplicate(value) {
      return comboboxOptions.some(comboboxOption => comboboxOption.value === value)
    }


  }

  function createHiddenOptions() {

    comboboxOptions.forEach(option => {
      select.add(createNewHiddenOption(option));

      function createNewHiddenOption(option) {
        const newOption = document.createElement('option');
        newOption.text = option.header
        newOption.value = option.value;
        return newOption;
      }
    });

  }

  function createVisibleOptions() {
    const divCustomSelect = createElementWithClassAndInnerHtml('div', 'custom-select');
    divCustomSelect.id = listboxId;
    divCustomSelect.setAttribute('role', 'listbox');

    const label = combobox.querySelector('.label-wrapper label');
    if (label?.id) {
      divCustomSelect.setAttribute('aria-labelledby', label.id);
    }

    comboboxOptions.forEach((option, index) => {
      divCustomSelect.append(createNewVisibleOption(option, index));
    })

    addNoResultsOption();

    customWrapper.append(divCustomSelect);


    function addNoResultsOption() {
      const noResultsOption = createNewVisibleOption({header: 'Ei hakutuloksia'});
      noResultsOption.setAttribute('aria-disabled', 'true');

      if (divCustomSelect.hasChildNodes()) {
        noResultsOption.classList.add('hidden');
      }

      divCustomSelect.append(noResultsOption);
    }

  }

  function setInitialSelectedOption() {
    select.selectedIndex = -1;

    if (comboboxSelectedValue) {
      setAsSelected(comboboxSelectedValue);
    }
  }

  function addInputWrapperListeners() {

    inputWrapper.addEventListener('click', event => {
      handleInputWrapperClick(event);
    })

    input.addEventListener('input', event => {
      handleInputChange(event);
    })

    input.addEventListener('keydown', event => {
      handleInputKeydown(event);
    })

  }

  function addCustomWrapperListeners() {

    const visibleOptions = getAllDescendants(customWrapper).filter(descendant => (descendant.classList.contains('custom-option')))

    visibleOptions.forEach(option => {

      option.addEventListener('click', event => {
        handleOptionClick(event);
      })

      // The focus stays in the input: a press on an option does not move it
      option.addEventListener('mousedown', event => {
        event.preventDefault();
      })

    });

  }

  // Escape in an open combobox closes only the options list: the event stops here, so a toolbar dropdown or a
  // dialog around the combobox stays open (their Escape listeners are on the window)
  function addEscapeListener() {
    combobox.addEventListener('keydown', event => {
      if (isExpanded() && event.code === 'Escape') {
        eventHandled(event);
        refreshOptions();
        restoreSelectedOption();
        closeAllComboboxes();
        input.focus();
      }
    });
  }

  function addWindowListeners() {

    window.addEventListener('click', event => {
      handleWindowClick(event);
    });

    window.addEventListener('keydown', event => {
      allComboboxes.forEach(combobox => {
        handleWindowKeydown(combobox, event);
      });
    });

  }


  //--------------------------------------------------------
  // Functions for handling events listened

  function handleInputWrapperClick(event) {
    eventHandled(event);

    if (buttonIsTarget(event.target)) {
      handleButtonClick();
      return;
    }

    if (inputIsTarget(event.target)) {
      handleInputClick();
      return;
    }

    handleWrapperClick();


    function handleButtonClick() {

      if (input.value && isExpanded()) {
        clearInput();
        unselectOptions();
        hideOptionsList();
      }

      toggleOptionsList();
      input.focus(); // the button is for the mouse: the focus goes back to the input
    }

    function handleInputClick() {
      showOptionsList();
    }

    function handleWrapperClick() {
      toggleOptionsList();
    }

    function buttonIsTarget(targetElement) {
      return targetElement.nodeName === 'BUTTON' || targetElement.nodeName === 'SPAN';
    }

    function inputIsTarget(targetElement) {
      return targetElement.nodeName === 'INPUT';
    }

  }

  function handleInputChange(event) {
    eventHandled(event);

    const filter = event.target.value.toLowerCase();
    const filteredOptions = filterOptions(filter);

    refreshOptions();
    refreshSelectedOption();
    hideAllOptions();
    showMatchedOptions();
    showOptionsList();

    if (filteredOptions.length === 0) {
      showNoResultsOption();
    }

    announce(filteredOptions.length === 0 ? 'Ei hakutuloksia' : `${filteredOptions.length} ${filteredOptions.length === 1 ? 'tulos' : 'tulosta'}`);

    function filterOptions(filter) {
      return comboboxOptions.filter(option => option.header?.toLowerCase().includes(filter) ||
        option.content?.toLowerCase().includes(filter) ||
        getMatchedSearchTerms(option, filter).length > 0);
    }

    function showMatchedOptions() {
      filteredOptions.forEach(option => {
        const customOption = getCustomOption(option.value);
        showMatchedSearchTerms(customOption, option);
        underlineMatches(customOption);
        customOption.classList.remove('hidden');

        function underlineMatches() {
          const header = customOption.querySelector('.custom-option-header');
          const content = customOption.querySelector('.custom-option-content');

          header.innerHTML = decorateMatch(header.innerHTML, filter);
          content.innerHTML = decorateMatch(content.innerHTML, filter);
        }

      })

    }

    // The option was found by its other names only: show them under the header
    function showMatchedSearchTerms(customOption, option) {
      if (!filter || option.header?.toLowerCase().includes(filter) || option.content?.toLowerCase().includes(filter)) {
        return;
      }

      const matchedTerms = getMatchedSearchTerms(option, filter);
      const content = customOption.querySelector('.custom-option-content');
      content.textContent = `Myös: ${matchedTerms.slice(0, 5).join(', ')}${matchedTerms.length > 5 ? ', …' : ''}`;
    }

  }

  function handleInputKeydown(event) {
    // Arrow down and up open the list and move the active option; the focus stays in the input
    if (event.code === 'ArrowDown' || event.code === 'ArrowUp') {
      eventHandled(event);

      if (!isExpanded()) {
        showOptionsList();
        setActiveOption(getActiveOption() || getSelectedCustomOption() || getShownOptions()[0]);
        return;
      }

      moveActiveOption(event.code === 'ArrowDown' ? 1 : -1);
      return;
    }

    // Enter selects the active option, or the first option shown, instead of submitting the form with the old value
    if (isExpanded() && (event.code === 'Enter' || event.code === 'NumpadEnter')) {
      eventHandled(event);
      const option = getActiveOption() || getShownOptions()[0];

      if (option) {
        selectOption(option);
      }
    }
  }

  function handleOptionClick(event) {
    eventHandled(event);
    selectOption(event.target);
  }

  function handleWindowClick(event) {
    if (!combobox.contains(event.target)) {

      if (combobox.classList.contains('expanded')) {
        refreshOptions();
        restoreSelectedOption();
      }

      closeAllComboboxes();
    }
  }

  function handleWindowKeydown(combobox, event) {
    if (combobox.classList.contains('expanded') && event.code === 'Escape') {
      eventHandled(event);
      refreshOptions();
      restoreSelectedOption();
      closeAllComboboxes();
    }

  }


  //--------------------------------------------------------
  // General combobox helper functions

  function clearInput() {
    input.value = '';
    input.focus();
    input.dispatchEvent(new Event('input'));
  }

  function closeAllComboboxes() {
    allComboboxes.forEach(combobox => {
      combobox.classList.remove('expanded');
      const comboboxInput = combobox.querySelector('input[role="combobox"]');
      comboboxInput?.setAttribute('aria-expanded', 'false');
      comboboxInput?.removeAttribute('aria-activedescendant');
    });
  }

  // index: the place of the option in comboboxOptions, for its id. No index: the "no results" option
  function createNewVisibleOption(optionObject, index) {
    const customOptionDiv = createElementWithClassAndInnerHtml('div', 'custom-option');
    customOptionDiv.dataset.value = optionObject.value;
    customOptionDiv.id = `${comboboxId}-option-${index ?? 'none'}`;
    customOptionDiv.setAttribute('role', 'option');
    customOptionDiv.setAttribute('aria-selected', 'false');

    const customOptionHeader = createElementWithClassAndInnerHtml('div', 'custom-option-header', optionObject.header);
    const customOptionContent = createElementWithClassAndInnerHtml('div', 'custom-option-content', optionObject.content);

    customOptionDiv.append(customOptionHeader, customOptionContent);

    return customOptionDiv;
  }

  function createElementWithClassAndInnerHtml(element, elementClass, elementInnerHtml) {
    const newElement = document.createElement(element);
    newElement.innerHTML = elementInnerHtml || '';
    newElement.classList.add(elementClass);

    return newElement;
  }

  function decorateMatch(string, substring) {
    if (!substring) {
      return string;
    }

    // The search text is matched as it is: ( ) . * and other characters of regular expressions are escaped
    const underlinedSubstring = `<span class="underlined">$&</span>`;
    const regExp = new RegExp(substring.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    return string.replace(regExp, underlinedSubstring);
  }

  function getMatchedSearchTerms(option, filter) {
    if (!filter || !Array.isArray(option.searchTerms)) {
      return [];
    }

    return option.searchTerms.filter(term => term.toLowerCase().includes(filter));
  }

  function getAllCustomOptions() {
    return document.querySelectorAll(`#${comboboxId} .custom-option`);
  }

  function getCustomOption(value) {
    const allCustomOptions = getAllCustomOptions();
    return [...allCustomOptions].filter(option => option.dataset.value === value)[0];
  }

  function getSelectedOption() {
    return select.options[select.options.selectedIndex];
  }

  function getSelectedCustomOption() {
    const selectedOption = getSelectedOption();
    return selectedOption ? getCustomOption(selectedOption.value) : undefined;
  }

  // The options shown in the list (not filtered out), without the "no results" option
  function getShownOptions() {
    return [...getAllCustomOptions()].filter(option => !option.classList.contains('hidden') && option.dataset.value !== 'undefined');
  }

  function getActiveOption() {
    const activeId = input.getAttribute('aria-activedescendant');
    return activeId ? document.getElementById(activeId) : undefined;
  }

  // The active option: highlighted, told by the screen reader (aria-activedescendant) and scrolled into view
  function setActiveOption(option) {
    getAllCustomOptions().forEach(customOption => customOption.classList.remove('active'));

    if (!option) {
      input.removeAttribute('aria-activedescendant');
      return;
    }

    option.classList.add('active');
    input.setAttribute('aria-activedescendant', option.id);
    option.scrollIntoView({block: 'nearest'});
  }

  // step 1: the next option shown, -1: the previous one. Stops at the first and the last option
  function moveActiveOption(step) {
    const shownOptions = getShownOptions();

    if (shownOptions.length === 0) {
      return;
    }

    const index = shownOptions.indexOf(getActiveOption());
    const nextIndex = index === -1 ? (step > 0 ? 0 : shownOptions.length - 1) : Math.min(Math.max(index + step, 0), shownOptions.length - 1);
    setActiveOption(shownOptions[nextIndex]);
  }

  function markSelected(customOption, selected) {
    customOption.dataset.selected = selected ? 'true' : 'false';
    customOption.setAttribute('aria-selected', selected ? 'true' : 'false');
  }

  function hideAllOptions() {
    const allCustomOptions = getAllCustomOptions();

    allCustomOptions.forEach(option => {
      option.classList.add('hidden');
    })
  }

  function hideOptionsList() {
    combobox.classList.remove('expanded');
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  }

  function isExpanded() {
    return combobox.classList.contains('expanded');
  }

  function refreshOptions() {
    customWrapper.replaceChildren();
    createVisibleOptions();
    addCustomWrapperListeners();
    input.removeAttribute('aria-activedescendant');
  }

  function refreshSelectedOption() {
    const selectedOption = getSelectedOption();

    if (!selectedOption) {
      return;
    }

    const selectedCustomOption = getCustomOption(selectedOption.value);
    markSelected(selectedCustomOption, true);
  }

  function restoreSelectedOption() {
    input.value = '';

    if (select.selectedIndex >= 0) {
      const selectedOption = getSelectedOption();

      input.value = selectedOption.text;
      refreshSelectedOption();
    }
  }

  function selectOption(targetElement) {
    const selectedOption = getCustomOptionElement(targetElement);
    const selectedOptionValue = selectedOption.dataset.value;

    refreshOptions();
    setAsSelected(selectedOptionValue);
    hideOptionsList();

    function getCustomOptionElement(selectedElement) {

      if (selectedElement.classList.contains('custom-option')) {
        return selectedElement;
      }

      return selectedElement.parentNode;
    }

  }

  function setAsSelected(value) {
    const selectedCustomOption = getCustomOption(value);
    const selectedCustomOptionHeader = selectedCustomOption.querySelector('.custom-option-header').innerText;

    unselectOptions();

    markSelected(selectedCustomOption, true);

    select.value = value;
    input.value = selectedCustomOptionHeader;
  }

  function showNoResultsOption() {
    const noResultsOption = customWrapper.querySelector(`.custom-option[data-value='undefined']`);
    noResultsOption.classList.remove('hidden');
  }

  function showOptionsList() {
    closeAllComboboxes();
    combobox.classList.add('expanded');
    input.setAttribute('aria-expanded', 'true');
  }

  function toggleOptionsList() {
    isExpanded()
      ? (closeAllComboboxes(), hideOptionsList())
      : (closeAllComboboxes(), showOptionsList())
  }

  function unselectOptions() {
    const allCustomOptions = getAllCustomOptions();

    allCustomOptions.forEach(customOption => {
      markSelected(customOption, false);
    });

    select.value = '';
    input.value = '';
  }

}
