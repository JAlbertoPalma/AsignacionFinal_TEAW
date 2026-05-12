//Router del lado del cliente (hash-based)
//Cubre: BOM (window, location.hash), DOM, enrutamiento sin recarga

(function () {
  'use strict';

  //Punto de montaje de toda la SPA
  const app = document.getElementById('app');

  /**
   * router()
   * Lee location.hash y monta el componente correcto en el contenedor
   * Se dispara en 'load' y 'hashchange' (eventos del BOM)
   */
  function router() {
    // Limpiar contenido principal
    app.innerHTML = '';

    // Montamos el Header
    //actualiza la clase "active" según el hash actual
    renderHeader(app);

    //Contenedor de la vista actual
    const content = document.createElement('main');
    content.className = 'content';
    app.appendChild(content);

    //Parsear la ruta del hash
    //BOM: location.hash devuelve la parte "#..." de la URL
    const hash = location.hash || '#/products';
    const segments = hash.replace('#/', '').split('/');
    const route = segments[0]; //osea /productos
    const param = segments[1]; //y /products/5

    // Enrutar según el hash
    switch (route) {
      case 'products':
        renderProductsList(content);
        break;

      case 'product':
        if (param) {
          renderProductDetail(content, param);
        } else {
          // Sin id lo redirigimos a la lista
          location.hash = '#/products';
        }
        break;

      case 'cart':
        renderCart(content);
        break;

      case 'stats':
        renderStats(content);
        break;

      default:
        //Ruta desconocida lo redirigimos a productos
        location.hash = '#/products';
        break;
    }
  }

  //Escuchar eventos de navegación del BOM
  window.addEventListener('hashchange', router);
  window.addEventListener('load', router);

  //Sincronizar badge del carrito al iniciar
  window.addEventListener('load', () => {
    updateCartBadge();
  });

})();
