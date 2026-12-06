(() => {
  'use strict';

  function init() {
    const english = document.body.dataset.lang === 'en';
    const normalize = value => String(value)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/ς/g, 'σ');

    const search = document.getElementById('publication-search');
    const status = document.getElementById('search-status');
    const empty = document.getElementById('no-results');
    const years = Array.from(document.querySelectorAll('details.year-group'));

    if (search && years.length) {
      const groups = years.map(year => ({
        year,
        count: year.querySelector('.year-count, [data-year-count]'),
        entries: Array.from(year.querySelectorAll('article.bibliography-entry'))
          .map(article => ({
            article,
            text: normalize(`${article.dataset.year || ''} ${article.textContent}`)
          }))
      }));
      const total = groups.reduce((sum, group) => sum + group.entries.length, 0);
      let savedOpenStates = null;

      function filterPublications() {
        const tokens = normalize(search.value).trim().split(/\s+/).filter(Boolean);
        const searching = tokens.length > 0;
        if (searching && savedOpenStates === null) {
          savedOpenStates = groups.map(group => group.year.open);
        }

        let visible = 0;
        groups.forEach((group, index) => {
          let matches = 0;
          group.entries.forEach(entry => {
            const show = tokens.every(token => entry.text.includes(token));
            entry.article.hidden = !show;
            if (show) matches += 1;
          });
          group.year.hidden = matches === 0;
          if (searching) group.year.open = matches > 0;
          else if (savedOpenStates !== null) group.year.open = savedOpenStates[index];
          if (group.count) group.count.textContent = String(matches);
          visible += matches;
        });

        if (status) {
          status.textContent = english
            ? `${visible} of ${total} publications`
            : `${visible} από ${total} δημοσιεύσεις`;
        }
        if (empty) empty.hidden = visible !== 0;
        if (!searching) savedOpenStates = null;
      }

      search.addEventListener('input', filterPublications);
      search.addEventListener('keydown', event => {
        if (event.key === 'Escape' && search.value) {
          search.value = '';
          filterPublications();
          event.preventDefault();
        }
      });
      filterPublications();
    }

    const menus = Array.from(document.querySelectorAll('details.mobile-menu'));
    menus.forEach(menu => menu.addEventListener('click', event => {
      const link = event.target instanceof Element && event.target.closest('a[href]');
      if (link && menu.contains(link)) menu.open = false;
    }));
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      menus.forEach(menu => {
        if (!menu.open) return;
        const focusWasInside = menu.contains(document.activeElement);
        menu.open = false;
        if (focusWasInside) menu.querySelector('summary')?.focus();
      });
    });

    const languageLinks = Array.from(document.querySelectorAll('a[data-preserve-hash]'))
      .filter(link => link.dataset.preserveHash !== 'false')
      .map(link => ({ link, originalHref: link.getAttribute('href') }));

    function syncLanguageLinks() {
      let hash = window.location.hash;
      if (hash) {
        try {
          if (!document.getElementById(decodeURIComponent(hash.slice(1)))) hash = '';
        } catch {
          hash = '';
        }
      }
      languageLinks.forEach(({ link, originalHref }) => {
        if (!originalHref) return;
        try {
          const target = new URL(originalHref, window.location.href);
          target.hash = hash;
          link.setAttribute('href', target.href);
        } catch {
          // A malformed optional link must not interrupt the rest of the page.
        }
      });
    }
    syncLanguageLinks();
    window.addEventListener('hashchange', syncLanguageLinks);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
