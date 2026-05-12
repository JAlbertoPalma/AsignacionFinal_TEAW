const CART_STORAGE_KEY = 'mini_tienda_cart';

// SECCIÓN CARRITO
/**
 * renderCart(container)
 * Muestra los productos en el carrito leídos desde localStorage.
 * @param {HTMLElement} container
 */
function renderCart(container) {
  container.innerHTML = '';

  //Encabezado
  const title = document.createElement('h1');
  title.className = 'section-title';
  title.textContent = 'Tu Carrito';

  const sub = document.createElement('p');
  sub.className = 'section-sub';
  sub.textContent = 'Estos productos están guardados en tu navegador (localStorage).';

  container.appendChild(title);
  container.appendChild(sub);

  //Leer el carrito desde el localStorage
  const cart = readCart();

  if (cart.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'cart-empty';
    empty.innerHTML = `
      <div class="empty-icon"></div>
      <p>Tu carrito está vacío.</p>
      <a href="#/products" class="btn btn-primary" style="display:inline-block;margin-top:12px">
        Ver productos
      </a>
    `;
    container.appendChild(empty);
    return;
  }

  // Tabla del carrito
  const table = document.createElement('table');
  table.className = 'cart-table';
  table.innerHTML = `
    <thead>
      <tr>
        <th>Producto</th>
        <th>Precio unit.</th>
        <th>Cantidad</th>
        <th>Subtotal</th>
        <th></th>
      </tr>
    </thead>
    <tbody id="cart-tbody"></tbody>
  `;
  container.appendChild(table);

  const tbody = table.querySelector('#cart-tbody');
  let total = 0;

  cart.forEach(item => {
    const subtotal = parseFloat(item.price) * (item.qty || 1);
    total += subtotal;

    const tr = document.createElement('tr');
    tr.dataset.id = item.id;
    tr.innerHTML = `
      <td style="display:flex;align-items:center;gap:12px;padding:14px 20px">
        <img
          src="${item.imageUrl || 'https://via.placeholder.com/50'}"
          alt="${item.name}"
          style="width:48px;height:48px;object-fit:cover;border-radius:6px;border:1px solid var(--border)"
          onerror="this.style.display='none'"
        />
        <span style="font-weight:600">${item.name}</span>
      </td>
      <td>$${parseFloat(item.price).toFixed(2)}</td>
      <td>
        <div class="qty-control">
          <button class="qty-btn" data-action="decrease">−</button>
          <span class="qty-value">${item.qty || 1}</span>
          <button class="qty-btn" data-action="increase">+</button>
        </div>
      </td>
      <td style="font-weight:700;color:var(--accent)">$${subtotal.toFixed(2)}</td>
      <td>
        <button class="btn btn-danger remove-btn" style="padding:6px 12px;font-size:0.8rem">
          Eliminar
        </button>
      </td>
    `;

    // -> Evento: cambiar cantidad
    tr.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        changeQty(item.id, btn.dataset.action);
        renderCart(container);
        updateCartBadge();
      });
    });

    // -> Evento: eliminar ítem (BOM: window.confirm)
    tr.querySelector('.remove-btn').addEventListener('click', () => {
      const confirmed = window.confirm(`¿Seguro que quieres eliminar "${item.name}" del carrito?`);
      if (confirmed) {
        removeFromCart(item.id);
        renderCart(container);
        updateCartBadge();
        showToast(`"${item.name}" eliminado del carrito.`, 'error');
      }
    });

    tbody.appendChild(tr);
  });

  //Total
  const totalRow = document.createElement('div');
  totalRow.className = 'cart-total-row';
  totalRow.innerHTML = `
    <span class="cart-total-label">Total estimado</span>
    <span class="cart-total-amount">$${total.toFixed(2)}</span>
  `;
  container.appendChild(totalRow);

  // -> Acciones del carrito
  const actions = document.createElement('div');
  actions.className = 'cart-actions';

  const clearBtn = document.createElement('button');
  clearBtn.className = 'btn btn-danger';
  clearBtn.textContent = 'Vaciar carrito';
  clearBtn.addEventListener('click', () => {
    if (window.confirm('¿Deseas vaciar completamente tu carrito?')) {
      clearCart();
      renderCart(container);
      updateCartBadge();
      window.alert('Carrito vaciado correctamente.');
    }
  });

  const continueBtn = document.createElement('a');
  continueBtn.className = 'btn btn-outline';
  continueBtn.href = '#/products';
  continueBtn.textContent = '← Seguir comprando';

  actions.appendChild(continueBtn);
  actions.appendChild(clearBtn);
  container.appendChild(actions);
}

//SECCIÓN ESTADÍSTICAS
/**
 * renderStats(container)
 * Muestra estadísticas del carrito local y del catálogo (via API).
 */
async function renderStats(container) {
  container.innerHTML = '';

  const title = document.createElement('h1');
  title.className = 'section-title';
  title.textContent = 'Estadísticas';

  const sub = document.createElement('p');
  sub.className = 'section-sub';
  sub.textContent = 'Resumen de tu carrito y del catálogo de la tienda.';

  container.appendChild(title);
  container.appendChild(sub);

  // Stats locales
  const cart = readCart();
  const cartTotal = cart.reduce((sum, i) => sum + parseFloat(i.price) * (i.qty || 1), 0);
  const cartItems = cart.reduce((sum, i) => sum + (i.qty || 1), 0);

  const localSection = document.createElement('div');
  localSection.innerHTML = '<h2 style="font-family:var(--font-head);margin-bottom:1rem;font-size:1.1rem;color:var(--text-muted);letter-spacing:.5px">Tu carrito (localStorage)</h2>';

  const localGrid = document.createElement('div');
  localGrid.className = 'stats-grid';
  localGrid.appendChild(createStatCard('Ítems en carrito', cartItems, 'unidades únicas + cantidades'));
  localGrid.appendChild(createStatCard('Total del carrito', `$${cartTotal.toFixed(2)}`, 'suma de todos los productos'));
  localGrid.appendChild(createStatCard('Líneas distintas', cart.length, 'tipos de producto diferentes'));

  localSection.appendChild(localGrid);
  container.appendChild(localSection);

  //Stats del servidor
  const serverSection = document.createElement('div');
  serverSection.innerHTML = '<h2 style="font-family:var(--font-head);margin-bottom:1rem;font-size:1.1rem;color:var(--text-muted);letter-spacing:.5px">Catálogo del servidor (API)</h2>';

  const serverGrid = document.createElement('div');
  serverGrid.className = 'stats-grid';
  serverGrid.innerHTML = '<div class="loader"><div class="spinner"></div></div>';
  serverSection.appendChild(serverGrid);
  container.appendChild(serverSection);

  //async/await + manejo de errores
  try {
    const res = await fetch('http://localhost:3000/api/stats');
    if (!res.ok) throw new Error(`Error del servidor: ${res.status}`);

    const stats = await res.json();
    serverGrid.innerHTML = '';
    serverGrid.appendChild(createStatCard('Total productos',   stats.totalProducts,  'en el catálogo'));
    serverGrid.appendChild(createStatCard('Con stock',          stats.inStock,        'disponibles'));
    serverGrid.appendChild(createStatCard('Agotados',          stats.outOfStock,     'sin stock'));
    serverGrid.appendChild(createStatCard('Precio promedio',   `$${stats.avgPrice}`, 'del catálogo'));
    serverGrid.appendChild(createStatCard('Unidades totales',  stats.totalStock,     'en todos los productos'));

  } catch (err) {
    serverGrid.innerHTML = '';
    const errorBox = document.createElement('div');
    errorBox.className = 'error-box';
    errorBox.innerHTML = `
      <div class="error-title">No se pudieron cargar las estadísticas del servidor</div>
      <div>${err.message}</div>
      <small style="color:var(--text-muted)">Verifica que el backend esté corriendo en localhost:3000</small>
    `;
    serverGrid.appendChild(errorBox);
  }
}

/** createStatCard(label, value, desc) → HTMLElement */
function createStatCard(label, value, desc) {
  const card = document.createElement('div');
  card.className = 'stat-card';
  card.innerHTML = `
    <div class="stat-label">${label}</div>
    <div class="stat-value">${value}</div>
    <div class="stat-desc">${desc}</div>
  `;
  return card;
}

// 
// Helpers localStorage
function readCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function persistCart(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function removeFromCart(id) {
  const cart = readCart().filter(i => i.id !== id);
  persistCart(cart);
}

function changeQty(id, action) {
  const cart = readCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;

  if (action === 'increase') {
    item.qty = (item.qty || 1) + 1;
  } else if (action === 'decrease') {
    item.qty = (item.qty || 1) - 1;
    if (item.qty <= 0) {
      persistCart(cart.filter(i => i.id !== id));
      return;
    }
  }
  persistCart(cart);
}

function clearCart() {
  localStorage.removeItem(CART_STORAGE_KEY);
}
