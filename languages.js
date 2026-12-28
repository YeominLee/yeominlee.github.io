/* Native links and <details> work even if this file cannot load. */
(() => {
  'use strict';
  const picker=document.querySelector('header .language');
  if (picker) {
    document.addEventListener('click', e => {
      if (!picker.contains(e.target) || e.target.closest('a')) picker.open=false;
    });
    document.addEventListener('keydown', e => {
      if (e.key==='Escape' && picker.open) {
        picker.open=false;
        picker.querySelector('summary').focus();
      }
    });
  }
  const modal=document.querySelector('.recipe-view');
  const data=document.getElementById('recipes-data');
  if (!modal?.showModal || !data) return;
  for (const a of document.querySelectorAll('[data-recipe]')) {
    a.setAttribute('aria-haspopup','dialog');
    a.addEventListener('click', e => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const card=data.content.getElementById(a.dataset.recipe)?.cloneNode(true);
      if (!card) return;
      e.preventDefault();
      card.removeAttribute('id');
      card.querySelector('img').loading='eager';
      modal.querySelector('[data-recipe-content]').replaceChildren(card);
      modal.setAttribute('aria-label',card.querySelector('h3').textContent);
      modal.showModal();
    });
  }
})();
