/**
 * renderHeader(container)
 * Monta el header de navegación dentro del contenedor recibido.
 * También actualiza el estado "activo" del enlace según el hash actual.
 *
 * @param {HTMLElement} container - El div#app principal
 */
function renderHeader(container) {
  // Creamos el elemento header
  const header = document.createElement('header');
  header.className = 'site-header';

  //Logo
  const logo = document.createElement('div');
  logo.className = 'logo';
  logo.innerHTML = 'Mini<span>Tienda</span>';

  //Navegación
  const nav = document.createElement('nav');

  const links = [
    { hash: '#/products', label: 'Productos', icon: '' },
    { hash: '#/cart',     label: 'Carrito',   icon: '', hasBadge: true },
    { hash: '#/stats',    label: 'Stats',     icon: '' },
  ];

  links.forEach(({ hash, label, icon, hasBadge }) => {
    const a = document.createElement('a');
    a.href = hash;
    //Marcamos enlace activo
    a.className = location.hash === hash ? 'active' : '';

    const iconSpan = document.createElement('span');
    iconSpan.textContent = icon;

    const labelSpan = document.createElement('span');
    labelSpan.textContent = label;

    a.appendChild(iconSpan);
    a.appendChild(labelSpan);

    //Badge del carrito mostrando cantidad de ítems
    if (hasBadge) {
      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.id = 'cart-badge';
      badge.textContent = getCartCount();
      a.appendChild(badge);
    }

    nav.appendChild(a);
  });

  header.appendChild(logo);
  header.appendChild(nav);

  // Insertar header al inicio del contenedor
  // y si ya existe un header anterior lo reemplazamos para no duplicarlo
  const existing = container.querySelector('header.site-header');
  if (existing) {
    container.replaceChild(header, existing);
  } else {
    container.insertBefore(header, container.firstChild);
  }

  //Toast container (BOM: fixed overlay)
  if (!document.getElementById('toast-container')) {
    const toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    document.body.appendChild(toastContainer);
  }
}

/**Lee cuántos ítems hay en el carrito del localStorage */
function getCartCount() {
  try {
    const cart = JSON.parse(localStorage.getItem('mini_tienda_cart')) || [];
    return cart.reduce((sum, item) => sum + (item.qty || 1), 0);
  } catch {
    return 0;
  }
}

/**
 * Actualiza el badge del carrito en el header sin re-renderizar todo
 * Se llama desde otros microfrontends cuando cambia el carrito
 */
function updateCartBadge() {
  const badge = document.getElementById('cart-badge');
  if (badge) badge.textContent = getCartCount();
}

/**
 * showToast(message, type)
 * Muestra una notificación flotante usando el BOM (document.body)
 * @param {string} message
 * @param {'success'|'error'|''} type
 */
function showToast(message, type = '') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  //Para autoremover después de 3s con animación de salida
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
