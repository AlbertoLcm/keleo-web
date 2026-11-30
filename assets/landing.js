(() => {
  const products = [
    { name: 'Hamburguesa', price: 125, image: 'assets/menu/burger.webp' },
    { name: 'Papas fritas', price: 55, image: 'assets/menu/fries.webp' },
    { name: 'Limonada', price: 40, image: 'assets/menu/lemonade.webp' },
    { name: 'Café americano', price: 35, image: 'assets/menu/coffee.webp' },
  ];
  let quantities = [0, 0, 0, 0];
  let stage = 0;
  let ready = false;
  let period = 'today';
  const content = document.getElementById('demo-content');
  const money = value => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(value);
  const total = () => products.reduce((sum, product, index) => sum + product.price * quantities[index], 0);
  const count = () => quantities.reduce((sum, value) => sum + value, 0);
  const lines = removable => products.map((product, index) => quantities[index] ? `<div class="order-line"><span>${quantities[index]} × ${product.name}</span><strong>${money(product.price * quantities[index])}</strong>${removable ? `<button class="remove" data-remove="${index}" aria-label="Quitar una unidad de ${product.name}">−</button>` : ''}</div>` : '').join('');
  function render() {
    document.querySelectorAll('.steps li').forEach((step, index) => {
      step.classList.toggle('current', index === stage);
      step.classList.toggle('done', index < stage);
      if (index === stage) step.setAttribute('aria-current', 'step'); else step.removeAttribute('aria-current');
    });
    document.querySelectorAll('.side-item').forEach((item, index) => item.classList.toggle('active', index === stage));
    const captions = ['Empieza aquí: agrega algo rico a la mesa 04.', ready ? 'Pedido listo. Ahora registra el cobro de esta mesa.' : 'La comanda ya está en cocina. Marca el pedido como listo para continuar.', 'Así de conectado: el pedido de tu mesa ya es una venta registrada.'];
    document.getElementById('demo-caption').textContent = captions[stage];
    renderAnalytics();
    if (stage === 0) {
      content.innerHTML = `<div class="demo-work"><div><div class="workspace-title"><h3>¿Qué vamos a pedir?</h3><span>Menú de ejemplo</span></div><div class="products">${products.map((p, i) => `<button class="product" data-add="${i}" aria-label="Agregar ${p.name}, ${money(p.price)}"><img class="food-photo" src="${p.image}" alt="" width="120" height="96"><span><strong>${p.name}</strong><small>${money(p.price)}</small></span><span class="plus" aria-hidden="true">+</span></button>`).join('')}</div><p class="helper">Toca un producto para agregarlo a la comanda.</p></div><div class="order"><div class="order-heading"><h3>Mesa 04</h3><span class="badge">${count() ? 'Ocupada' : 'Nueva comanda'}</span></div>${count() ? lines(true) : '<p class="empty">Una mesa por atender.<br>Un buen servicio por empezar.</p>'}<div class="order-total"><span>Total</span><span>${money(total())}</span></div><button class="button" data-action="send" ${count() ? '' : 'disabled'}>Enviar a cocina</button></div></div>`;
    } else if (stage === 1) {
      content.innerHTML = `<div class="demo-work"><div><div class="workspace-title"><h3>Tu cocina ya tiene el pedido.</h3></div><div class="kitchen-card"><span class="badge">${ready ? 'Listo para servir' : 'Por preparar'}</span><h3>Mesa 04 · Comanda #001</h3><div class="kitchen-items">${products.map((p, i) => quantities[i] ? `<div>${quantities[i]} × ${p.name}</div>` : '').join('')}</div></div><p class="helper">${ready ? 'El equipo puede servir y cobrar la cuenta.' : 'Cada pedido tiene su lugar. El equipo de cocina puede ver qué preparar.'}</p></div><div class="order"><div class="order-heading"><h3>Cuenta de la mesa</h3><span class="badge">Mesa 04</span></div>${lines(false)}<div class="order-total"><span>Total</span><span>${money(total())}</span></div><button class="button" data-action="${ready ? 'pay' : 'ready'}">${ready ? 'Simular cobro' : 'Marcar pedido listo'}</button></div></div>`;
    } else {
      content.innerHTML = `<div class="success"><span class="success-icon" aria-hidden="true">✓</span><h3>Buen servicio. Cuenta cerrada.</h3><p>La venta quedó registrada y la mesa está disponible otra vez.</p><div class="sale-stats"><div><strong>${money(total())}</strong><span>Venta de ejemplo</span></div><div><strong>${count()}</strong><span>Productos vendidos</span></div><div><strong>04</strong><span>Mesa libre</span></div></div><a class="button" href="#metricas">Ver mi venta en las métricas</a><button class="reset" data-action="reset">Probar con otro pedido</button></div>`;
    }
  }
  content.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const focusIndex = button.dataset.add ?? button.dataset.remove;
    if (button.dataset.add !== undefined && stage === 0) quantities[Number(button.dataset.add)] = Math.min(99, quantities[Number(button.dataset.add)] + 1);
    if (button.dataset.remove !== undefined && stage === 0) quantities[Number(button.dataset.remove)] = Math.max(0, quantities[Number(button.dataset.remove)] - 1);
    const action = button.dataset.action;
    if (action === 'send' && stage === 0 && count()) stage = 1;
    if (action === 'ready' && stage === 1) ready = true;
    if (action === 'pay' && stage === 1 && ready) stage = 2;
    if (action === 'reset') { reset(); return; }
    render();
    if (focusIndex !== undefined) content.querySelector(`[data-${button.dataset.add !== undefined ? 'add' : 'remove'}="${focusIndex}"]`)?.focus({ preventScroll: true });
    else { const target = content.querySelector('h3'); target?.setAttribute('tabindex', '-1'); target?.focus({ preventScroll: true }); }
  });
  function renderAnalytics() {
    const today = period === 'today';
    const paid = stage === 2;
    const revenue = today ? 6480 + (paid ? total() : 0) : 5420;
    const change = ((revenue - (today ? 5420 : 4980)) / (today ? 5420 : 4980) * 100).toFixed(1);
    const hourly = today ? [480, 960, 1560, 1920, 1080, 480 + (paid ? total() : 0)] : [420, 800, 1300, 1450, 1000, 450];
    const max = Math.max(...hourly);
    const sold = today ? [22, 18, 32, 36] : [18, 16, 28, 30];
    const ranking = products.map((p, i) => ({ ...p, units: sold[i] + (today && paid ? quantities[i] : 0) })).sort((a, b) => b.units - a.units);
    document.getElementById('analytics-content').innerHTML = `<div class="metric-grid"><article class="metric-card"><span>Ventas ${today ? 'de hoy' : 'de ayer'}</span><strong>${money(revenue)}</strong><small class="metric-trend">+${change}% vs. ${today ? 'ayer' : 'el día anterior'}</small></article><article class="metric-card"><span>Mesas ocupadas${today ? '' : ' al cierre'}</span><strong>${today ? (stage === 0 && !count() || paid ? '5' : '6') : '0'} <small>/ 12</small></strong><small>${today ? 'Visibilidad del servicio actual' : 'Servicio finalizado'}</small></article><article class="metric-card"><span>Pendientes de cocina${today ? '' : ' al cierre'}</span><strong>${today ? 3 + (stage === 1 && !ready ? count() : 0) : 0}</strong><small>Unidades por preparar</small></article></div><div class="analytics-charts"><article class="sales-chart"><div class="chart-heading"><h4>Ventas por hora</h4><span>MXN · ${today ? 'Hoy' : 'Ayer'}</span></div><div class="hour-bars" role="img" aria-label="Ventas por hora: ${hourly.map((v,i) => `${12 + i * 2} horas: ${money(v)}`).join('; ')}">${hourly.map((v, i) => `<div class="hour-column"><span>${money(v)}</span><div class="bar-track"><div class="hour-bar ${i === 3 ? 'peak' : ''}" style="height:${Math.max(3, v / max * 100)}%"></div></div><span>${12 + i * 2}:00</span></div>`).join('')}</div><p class="chart-note">Reconoce cuándo se concentra la actividad de tu jornada.</p></article><article class="top-products"><div class="chart-heading"><h4>Lo que más sale</h4><span>Unidades vendidas</span></div>${ranking.slice(0, 3).map(p => `<div class="ranking-row"><img src="${p.image}" alt="" width="46" height="46" loading="lazy"><div><strong>${p.name}</strong><span>${p.units} unidades</span></div><b>${money(p.units * p.price)}</b></div>`).join('')}<p class="chart-note">Importes de productos antes de descuentos de cuenta.</p></article></div>`;
    document.querySelectorAll('[data-period]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.period === period)));
    document.getElementById('analytics-feedback').textContent = paid ? (today ? `Tu venta simulada de ${money(total())} ya está incluida en las ventas y los productos de hoy.` : 'Estás consultando ayer. Vuelve a Hoy para ver tu venta simulada.') : 'Cobra una comanda en el simulador y mira cómo se suma a las ventas de hoy.';
  }
  document.querySelectorAll('[data-period]').forEach(button => button.addEventListener('click', () => { period = button.dataset.period; renderAnalytics(); }));
  function reset() { quantities = [0, 0, 0, 0]; stage = 0; ready = false; render(); }
  document.getElementById('reset').addEventListener('click', reset);
  render();
})();
