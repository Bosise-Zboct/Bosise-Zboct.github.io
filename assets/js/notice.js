(function () {
  const saved = localStorage.getItem('bosise-theme');
  mdui.setTheme(saved === 'dark' ? 'dark' : 'light');

  const container = document.getElementById('notice-list');

  BosiseNotices.load()
    .then(() => {
      BosiseNotices.render(container, { latest: false, more: false });
    })
    .catch((error) => {
      console.error(error);
    });
})();
