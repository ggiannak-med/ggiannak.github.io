'use strict';
// Core content and language navigation also work without JavaScript.
document.querySelectorAll('.mobile-nav a').forEach(link => {
  link.addEventListener('click', () => link.closest('details').removeAttribute('open'));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    const menu = document.querySelector('.mobile-menu[open]');
    if (menu) { menu.removeAttribute('open'); menu.querySelector('summary').focus(); }
  }
});
const languageLinks = document.querySelectorAll('a.lang-switch');
function preserveSection() {
  languageLinks.forEach(link => { link.href = link.dataset.page + location.hash; });
}
preserveSection();
window.addEventListener('hashchange', preserveSection);
const filterBox = document.querySelector('.pub-filters');
const filterButtons = document.querySelectorAll('.filter');
const publicationRows = document.querySelectorAll('.publication');
const publicationCount = document.querySelector('.pub-count');
if (filterBox && publicationCount) {
  filterBox.hidden = false;
  publicationCount.hidden = false;
  filterButtons.forEach(button => button.addEventListener('click', () => {
    const category = button.dataset.filter;
    filterButtons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    let visible = 0;
    publicationRows.forEach(row => {
      row.hidden = category !== 'all' && !row.dataset.topics.split(' ').includes(category);
      if (!row.hidden) visible++;
    });
    publicationCount.textContent = document.documentElement.lang === 'el'
      ? `${visible} από ${publicationRows.length} επιλεγμένες δημοσιεύσεις`
      : `${visible} of ${publicationRows.length} selected publications`;
  }));
}
if ('IntersectionObserver' in window) {
  const nav = document.querySelectorAll('.desktop-nav a[href^="#"]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      nav.forEach(link => {
        if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      });
    });
  }, {rootMargin:'-18% 0px -62% 0px',threshold:0});
  document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
}

// Search is local to the already rendered bibliography; no visitor data is sent.
const bibliographyControls = document.querySelector('.bibliography-controls');
if (bibliographyControls) {
  bibliographyControls.hidden = false;
  const search = document.querySelector('#bibliography-query');
  const year = document.querySelector('#bibliography-year');
  const reset = document.querySelector('#bibliography-reset');
  const rows = Array.from(document.querySelectorAll('.bibliography-entry'));
  const count = document.querySelector('.bibliography-count');
  const empty = document.querySelector('.no-results');
  const normalise = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase();
  const searchable = rows.map(row => normalise(row.textContent));
  function filterBibliography() {
    const terms = normalise(search.value.trim()).split(/\s+/).filter(Boolean);
    let visible = 0;
    rows.forEach((row,index) => {
      row.hidden = !(year.value === 'all' || row.dataset.year === year.value) || !terms.every(term => searchable[index].includes(term));
      if (!row.hidden) visible++;
    });
    count.textContent = document.documentElement.lang === 'el' ? `${visible} από ${rows.length} βιβλιογραφικές εγγραφές` : `${visible} of ${rows.length} bibliographic records`;
    empty.hidden = visible !== 0;
  }
  search.addEventListener('input',filterBibliography);
  year.addEventListener('change',filterBibliography);
  reset.addEventListener('click',() => {search.value='';year.value='all';filterBibliography();search.focus();});
}
