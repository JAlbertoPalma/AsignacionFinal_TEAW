const API_BASE = 'http://localhost:3000';

/**
 * renderProductsList(container)
 * Obtiene los productos de la API REST y los muestra en tarjetas.
 * @param {HTMLElement} container
 */
async function renderProductsList(container) {
  container.innerHTML = '';

  //Encabezado de sección
  const title = document.createElement('h1');
  title.className = 'section-title';
  title.textContent = 'Catálogo de Productos';

  const sub = document.createElement('p');
  sub.className = 'section-sub';
  sub.textContent = 'Explora nuestra selección y agrega lo que necesites al carrito.';

  container.appendChild(title);
  container.appendChild(sub);

  //Spinner de carga
  const loader = document.createElement('div');
  loader.className = 'loader';
  loader.innerHTML = '<div class="spinner"></div>';
  container.appendChild(loader);

  //Fetch a la API con async/await
  try {
    const response = await fetch(`${API_BASE}/api/products`);

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.message || `Error del servidor: ${response.status}`);
    }

    const products = await response.json();
    loader.remove();

    if (products.length === 0) {
      const empty = document.createElement('p');
      empty.style.color = 'var(--text-muted)';
      empty.textContent = 'No hay productos disponibles en este momento.';
      container.appendChild(empty);
      return;
    }

    // Grid de tarjetas
    const grid = document.createElement('div');
    grid.className = 'products-grid';

    products.forEach(product => {
      grid.appendChild(createProductCard(product));
    });

    container.appendChild(grid);

  } catch (err) {
    loader.remove();

    const errorBox = document.createElement('div');
    errorBox.className = 'error-box';
    errorBox.innerHTML = `
      <div class="error-title"> No se pudieron cargar los productos</div>
      <div>${err.message}</div>
      <button class="btn btn-outline" onclick="renderProductsList(this.closest('main'))">
        🔄 Reintentar
      </button>
    `;
    container.appendChild(errorBox);
  }
}

/**
 * createProductCard(product) → HTMLElement
 * Crea una tarjeta DOM para un producto.
 */
function createProductCard(product) {
  const card = document.createElement('div');
  card.className = 'product-card';

  const outOfStock = product.stock === 0;

  card.innerHTML = `
    <div class="img-wrap">
      <img
        src="${product.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'}"
        alt="${product.name}"
        loading="lazy"
        onerror="this.src='https://via.placeholder.com/400x300?text=Sin+imagen'"
      />
    </div>
    <div class="card-body">
      <span class="category-tag">${product.category || 'General'}</span>
      <h3>${product.name}</h3>
      <div class="price">$${parseFloat(product.price).toFixed(2)}</div>
      <div class="stock-info ${outOfStock ? 'stock-out' : ''}">
        ${outOfStock ? 'Agotado' : `${product.stock} disponibles`}
      </div>
      <div class="card-actions">
        <button class="btn btn-outline detail-btn">Ver detalle</button>
        <button class="btn btn-primary add-cart-btn" ${outOfStock ? 'disabled' : ''}>
          ${outOfStock ? 'Agotado' : '+ Carrito'}
        </button>
      </div>
    </div>
  `;

  // -> Evento: Ver detalle
  card.querySelector('.detail-btn').addEventListener('click', () => {
    // BOM: cambiar hash para navegar al detalle
    location.hash = `#/product/${product.id}`;
  });

  // -> Evento: Agregar al carrito
  card.querySelector('.add-cart-btn').addEventListener('click', () => {
    addToCart(product);
    showToast(`"${product.name}" agregado al carrito`, 'success');
    updateCartBadge();
  });

  return card;
}

/**
 * renderProductDetail(container, productId)
 * Muestra el detalle de un producto específico.
 */
async function renderProductDetail(container, productId) {
  container.innerHTML = '';

  //Link de regreso (BOM: history API)
  const back = document.createElement('a');
  back.className = 'back-link';
  back.href = '#/products';
  back.innerHTML = '← Volver al catálogo';
  container.appendChild(back);

  //Spinner
  const loader = document.createElement('div');
  loader.className = 'loader';
  loader.innerHTML = '<div class="spinner"></div>';
  container.appendChild(loader);

  try {
    const response = await fetch(`${API_BASE}/api/products/${productId}`);
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.message || `Producto no encontrado (${response.status})`);
    }

    const product = await response.json();
    loader.remove();

    const outOfStock = product.stock === 0;

    const detail = document.createElement('div');
    detail.className = 'product-detail';
    detail.innerHTML = `
      <div class="detail-img">
        <img
          src="${product.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600'}"
          alt="${product.name}"
          onerror="this.src='https://via.placeholder.com/600x450?text=Sin+imagen'"
        />
      </div>
      <div class="detail-info">
        <span class="category-tag">${product.category || 'General'}</span>
        <h1 class="section-title">${product.name}</h1>
        <div class="detail-price">$${parseFloat(product.price).toFixed(2)}</div>
        <p class="detail-desc">${product.description || 'Sin descripción disponible.'}</p>
        <div class="stock-info ${outOfStock ? 'stock-out' : ''}">
          ${outOfStock ? 'Producto agotado' : `Stock disponible: ${product.stock} unidades`}
        </div>
        <div style="display:flex;gap:12px;margin-top:8px">
          <button class="btn btn-primary add-detail-btn" style="flex:1" ${outOfStock ? 'disabled' : ''}>
            ${outOfStock ? 'Agotado' : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    `;

    detail.querySelector('.add-detail-btn')?.addEventListener('click', () => {
      addToCart(product);
      showToast(`"${product.name}" agregado al carrito`, 'success');
      updateCartBadge();
    });

    container.appendChild(detail);

  } catch (err) {
    loader.remove();
    const errorBox = document.createElement('div');
    errorBox.className = 'error-box';
    errorBox.innerHTML = `
      <div class="error-title">Error al cargar el producto</div>
      <div>${err.message}</div>
    `;
    container.appendChild(errorBox);
  }
}

//Helpers de carrito 
const CART_KEY = 'mini_tienda_cart';

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

/**
 * addToCart(product)
 * Agrega un producto al carrito en localStorage.
 * Si ya existe, incrementa la cantidad.
 */
function addToCart(product) {
  const cart = getCart();
  const existing = cart.find(item => item.id === product.id);

  if (existing) {
    existing.qty = (existing.qty || 1) + 1;
  } else {
    cart.push({
      id:       product.id,
      name:     product.name,
      price:    product.price,
      imageUrl: product.imageUrl,
      qty:      1,
    });
  }

  saveCart(cart);
}
