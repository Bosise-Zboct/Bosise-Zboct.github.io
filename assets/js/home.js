(function () {
  const THEME_KEY = 'bosise-theme';
  const saved = localStorage.getItem(THEME_KEY);
  const initial = saved === 'dark' ? 'dark' : 'light';

  mdui.setTheme(initial);

  const toggle = document.querySelector('.theme-toggle');

  toggle.addEventListener('click', () => {
    const isDark = document.documentElement.classList.contains('mdui-theme-dark');
    const next = isDark ? 'light' : 'dark';
    mdui.setTheme(next);
    localStorage.setItem(THEME_KEY, next);
  });

  const container = document.getElementById('notice-latest');

  const aboutDialog = document.getElementById('about-dialog');
  const aboutBody = document.getElementById('about-body');

  marked.setOptions({ gfm: true, breaks: true });
  aboutBody.innerHTML = marked
    .parse(aboutBody.textContent.trim())
    .replace('<p><strong>', '<p><strong class="about-title">');

  document.getElementById('about-open').addEventListener('click', () => {
    aboutDialog.open = true;
  });

  document.getElementById('about-close').addEventListener('click', () => {
    aboutDialog.open = false;
  });

  BosiseNotices.load()
    .then(() => {
      BosiseNotices.render(container, { limit: 1, latest: true, more: true });
    })
    .catch((error) => {
      console.error(error);
    });
})();
