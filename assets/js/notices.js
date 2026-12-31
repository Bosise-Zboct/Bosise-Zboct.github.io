(function () {
  const DATA_URL = './assets/data/notices.json';
  const dialog = document.getElementById('notice-dialog');

  let notices = [];

  const pad = (n) => String(n).padStart(2, '0');

  const escapeHtml = (text) =>
    String(text).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[c]));

  marked.setOptions({ gfm: true, breaks: true });

  const renderMd = (text) => marked.parse(text || '').trim();

  const renderInline = (text) => marked.parseInline(text || '').trim();

  const byDateDesc = (list) =>
    list.slice().sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

  const parseParts = (iso) => {
    const matched = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(iso);
    if (!matched) {
      return null;
    }
    return {
      year: matched[1],
      month: matched[2],
      day: matched[3],
      hour: matched[4] || '00',
      minute: matched[5] || '00',
      second: matched[6] || '00',
    };
  };

  function formatDate(iso) {
    const parts = parseParts(iso);
    if (parts) {
      return `${parts.year}.${parts.month}.${parts.day}`;
    }
    const d = new Date(iso);
    return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
  }

  function formatDateTime(iso) {
    const parts = parseParts(iso);
    if (parts) {
      return `${parts.year}.${parts.month}.${parts.day} ${parts.hour}:${parts.minute}:${parts.second}`;
    }
    const d = new Date(iso);
    return `${formatDate(iso)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  function cardHtml(notice, options) {
    const badge = options.latest ? '<mdui-badge class="notice-card__badge">Latest</mdui-badge>' : '';
    const more = options.more
      ? '<div class="notice__more"><mdui-button variant="text" data-more>更多</mdui-button></div>'
      : '';

    return `
      <mdui-card class="notice-card" variant="elevated" clickable role="button" tabindex="0" data-id="${escapeHtml(notice.id)}">
        <div class="notice-card__body">
          <div class="notice-card__head">
            ${badge}
            <h2 class="notice-card__title">${escapeHtml(notice.title)}</h2>
            <span class="notice-card__date">${formatDate(notice.publishedAt)}</span>
          </div>
          <p class="notice-card__snippet">${renderInline(notice.body)}</p>
        </div>
      </mdui-card>
      ${more}`;
  }

  function openDialog(notice) {
    dialog.innerHTML = `
      <span slot="headline">${escapeHtml(notice.title)}</span>
      <div class="dialog-meta">
        <mdui-badge variant="large">发布时间 ${formatDateTime(notice.publishedAt)}</mdui-badge>
      </div>
      <div class="dialog-body">${renderMd(notice.body)}</div>
      ${notice.signature ? `<p class="dialog-sign">${renderInline(notice.signature)}</p>` : ''}
      <mdui-button slot="action" variant="text" data-close>关闭</mdui-button>`;

    dialog.querySelector('[data-close]').addEventListener('click', () => {
      dialog.open = false;
    });

    dialog.open = true;
  }

  function findNotice(id) {
    return notices.find((item) => item.id === id);
  }

  function handleActivate(target) {
    const card = target.closest('.notice-card');
    if (!card) {
      return;
    }

    const notice = findNotice(card.dataset.id);
    if (notice) {
      openDialog(notice);
    }
  }

  function bind(container) {
    container.addEventListener('click', (event) => {
      const more = event.target.closest('[data-more]');
      if (more) {
        event.stopPropagation();
        window.location.href = './notice.html';
        return;
      }

      handleActivate(event.target);
    });

    container.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') {
        return;
      }
      if (event.target.closest('[data-more]')) {
        return;
      }
      if (!event.target.closest('.notice-card')) {
        return;
      }
      event.preventDefault();
      handleActivate(event.target);
    });
  }

  async function load() {
    const response = await fetch(DATA_URL, { cache: 'no-cache' });
    if (!response.ok) {
      throw new Error(`公告数据加载失败：${response.status}`);
    }
    const data = await response.json();
    notices = byDateDesc(data.notices || []);
    return notices;
  }

  function render(container, options) {
    const settings = Object.assign({ limit: 0, latest: false, more: false }, options);
    const list = settings.limit > 0 ? notices.slice(0, settings.limit) : notices;
    container.innerHTML = list
      .map((notice) => cardHtml(notice, settings))
      .join('');
    bind(container);
  }

  window.BosiseNotices = { load, render };
})();
