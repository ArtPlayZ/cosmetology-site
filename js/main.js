document.addEventListener('DOMContentLoaded', () => {
  const burger = document.querySelector('.burger');
  const navLinks = document.querySelector('.nav-links');
  if (burger && navLinks) {
    const setMenu = open => {
      navLinks.classList.toggle('open', open);
      burger.classList.toggle('active', open);
      burger.setAttribute('aria-expanded', String(open));
    };
    burger.setAttribute('aria-expanded', 'false');
    burger.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
    navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') setMenu(false);
    });
  }

  const filters = document.querySelectorAll('#filters .filter');
  if (filters.length) {
    filters.forEach(f => f.addEventListener('click', () => {
      filters.forEach(x => x.classList.remove('active'));
      f.classList.add('active');
      const key = f.dataset.filter;
      document.querySelectorAll('#productGrid .product-card').forEach(card => {
        const match = key === 'all' || card.dataset.skin === key || card.dataset.concern === key;
        card.style.display = match ? '' : 'none';
      });
    }));
  }

  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const parent = tab.closest('.tabs');
      parent.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      const target = document.querySelector('#' + tab.dataset.tab);
      if (target) target.classList.add('active');
    });
  });

  const consultForm = document.querySelector('#consultForm');
  if (consultForm) consultForm.addEventListener('submit', e => {
    e.preventDefault();
    alert('Демонстрационный режим: данные не отправлены и не сохраняются.');
    consultForm.reset();
  });

  const bookingForm = document.querySelector('#bookingForm');
  if (bookingForm) bookingForm.addEventListener('submit', e => {
    e.preventDefault();
    alert('Демонстрационный режим: запись не создана, данные никуда не отправлены.');
    bookingForm.reset();
  });

  const adminForm = document.querySelector('#adminForm');
  const adminList = document.querySelector('#adminList');
  if (adminForm && adminList) {
    const readProducts = () => {
      try {
        const stored = JSON.parse(localStorage.getItem('cosmo_products') || '[]');
        return Array.isArray(stored) ? stored.filter(p => p && typeof p === 'object') : [];
      } catch (_) {
        return [];
      }
    };
    const saveProducts = items => {
      localStorage.setItem('cosmo_products', JSON.stringify(items));
    };
    const render = () => {
      const items = readProducts();
      adminList.replaceChildren();
      if (!items.length) {
        const empty = document.createElement('p');
        empty.style.color = 'var(--muted)';
        empty.textContent = 'Пока пусто';
        adminList.appendChild(empty);
        return;
      }
      items.forEach((product, index) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:1rem';

        const details = document.createElement('div');
        const name = document.createElement('strong');
        name.textContent = String(product.name || '');
        const meta = document.createElement('small');
        meta.textContent = String(product.brand || '') + ' · ' + String(product.price || '') + ' руб.';
        details.append(name, document.createElement('br'), meta);

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'btn btn-sm';
        remove.textContent = 'Удалить';
        remove.addEventListener('click', () => {
          const current = readProducts();
          current.splice(index, 1);
          saveProducts(current);
          render();
        });

        card.append(details, remove);
        adminList.appendChild(card);
      });
    };
    adminForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(adminForm);
      const items = readProducts();
      items.push({
        name: String(fd.get('name') || ''),
        brand: String(fd.get('brand') || ''),
        price: String(fd.get('price') || '')
      });
      saveProducts(items);
      adminForm.reset();
      render();
    });
    render();
  }
});