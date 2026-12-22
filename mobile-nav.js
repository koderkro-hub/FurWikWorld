(() => {
  const headers = [...document.querySelectorAll('.cw-top, .game-top')];
  if (!headers.length) return;
  headers.forEach((header, index) => {
    const nav = header.querySelector('nav');
    if (!nav || header.querySelector('.fw-mobile-toggle')) return;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'fw-mobile-toggle';
    toggle.setAttribute('aria-label', 'Открыть меню');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.innerHTML = '<span></span><span></span><span></span>';
    header.insertBefore(toggle, nav);
    const account = header.querySelector('.cw-account');
    const gameUser = header.querySelector('#game-user');
    if (account) {
      account.classList.add('fw-menu-account');
      nav.appendChild(account);
    } else if (gameUser) {
      gameUser.classList.add('fw-menu-account','fw-game-user');
      nav.appendChild(gameUser);
    }
    const close = () => {
      header.classList.remove('fw-menu-open');
      toggle.setAttribute('aria-expanded','false');
      toggle.setAttribute('aria-label','Открыть меню');
    };
    toggle.addEventListener('click', () => {
      const open = header.classList.toggle('fw-menu-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) close();
    });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
    document.addEventListener('click', event => {
      if (!header.contains(event.target)) close();
    });
  });
})();