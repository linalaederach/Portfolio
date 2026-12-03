(() => {
  const choices = document.querySelectorAll('[data-language]');
  const translations = [...document.querySelectorAll('[data-en], [data-de], [data-it]')].map((element) => {
    const attribute = ['aria-label', 'alt', 'content'].find((name) => element.hasAttribute(name));
    const original = attribute ? element.getAttribute(attribute) : element.textContent;
    return {
      element,
      attribute,
      de: element.dataset.de ?? original,
      en: element.dataset.en || original,
      it: element.dataset.it || original,
    };
  });

  function applyLanguage(language) {
    const previous = document.documentElement.lang;
    document.documentElement.lang = language;
    for (const translation of translations) {
      const { element, attribute } = translation;
      if (attribute) element.setAttribute(attribute, translation[language]);
      else element.textContent = translation[language];
    }

    for (const choice of choices) {
      choice.setAttribute('aria-pressed', String(choice.dataset.language === language));
    }
    if (previous !== language) window.dispatchEvent(new Event('languagechange'));
  }

  function restoreLanguage() {
    let language = document.documentElement.lang;
    try {
      language = localStorage.getItem('portfolio-language') ?? language;
    } catch {
      // The current language remains available without browser storage.
    }
    applyLanguage(['de', 'en', 'it'].includes(language) ? language : 'de');
  }

  restoreLanguage();
  window.addEventListener('pageshow', restoreLanguage);

  for (const choice of choices) {
    choice.addEventListener('click', () => {
      const language = choice.dataset.language;
      applyLanguage(language);
      try {
        localStorage.setItem('portfolio-language', language);
      } catch {
        // The current page already reflects the selected language.
      }
    });
  }
})();
