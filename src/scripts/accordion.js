//---------------------------------------------------------------------------//
// Accordion                                                                 //
//---------------------------------------------------------------------------//
//
// Markup (styles/accordion.css):
//
//   <div class="accordion">
//     <h3 class="accordion-title">
//       <button type="button" id="faqAccordion" class="accordion-heading"
//               aria-expanded="false" aria-controls="faqAccordion-content">
//         <span class="accordion-heading-icon" aria-hidden="true"><span class="material-icons"></span></span>
//         <span class="accordion-heading-text">Heading</span>
//       </button>
//     </h3>
//     <div id="faqAccordion-content" class="accordion-content" role="region" aria-labelledby="faqAccordion">
//       Content
//     </div>
//   </div>
//
// The state is the aria-expanded attribute of the heading button: the content is shown when it is "true".
// Set aria-expanded="true" in the markup to open an accordion by default.
// The older markup with a <div class="accordion-heading"> still works: its state is the class .expanded.

import {eventHandled} from './uiUtils.js';


// Click handler of an accordion heading. Uses currentTarget, so that a click on the text or icon inside the
// heading toggles the accordion of the heading.
export function toggleAccordion(event) {
  const heading = event.currentTarget;

  setAccordionExpanded(heading, !isAccordionExpanded(heading));

  return eventHandled(event);
}

export function isAccordionExpanded(heading) {
  if (heading.hasAttribute('aria-expanded')) {
    return heading.getAttribute('aria-expanded') === 'true';
  }

  return heading.classList.contains('expanded');
}

export function setAccordionExpanded(heading, expanded) {
  if (heading.hasAttribute('aria-expanded')) {
    heading.setAttribute('aria-expanded', String(expanded));
    return;
  }

  heading.classList.toggle('expanded', expanded);
}

// The accordion headings in parentElement, or in the whole document
export function getAllAccordions(parentElement = document) {
  return parentElement.querySelectorAll('.accordion-heading');
}

export function addToggleAccordionEventListeners(accordions) {
  accordions.forEach(accordion => {
    accordion.addEventListener('click', toggleAccordion);
  });
}

// Opens the accordion whose heading id is the fragment of the URL (/#faqAccordion) and scrolls it into view.
// Call it on page load and on the hashchange event, so that links to an accordion open it.
// Returns the heading, or null when the fragment is not an accordion.
export function openAccordionFromHash(hash = window.location.hash) {
  if (!hash || hash.length < 2) {
    return null;
  }

  const heading = document.getElementById(decodeURIComponent(hash.slice(1)));

  if (!heading?.classList.contains('accordion-heading')) {
    return null;
  }

  setAccordionExpanded(heading, true);
  heading.scrollIntoView({block: 'start'});

  return heading;
}
