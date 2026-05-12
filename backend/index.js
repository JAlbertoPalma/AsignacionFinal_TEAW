// Servidor principal Express
require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const sequelize = require('./models/db');
const Product   = require('./models/Product');
const productRoutes = require('./routes/products.routes');

const app  = express();
const PORT = process.env.PORT || 3000;

//Middlewares
app.use(cors());
app.use(express.json());

//Ruta de estado
app.get('/api/status', (req, res) => {
  res.json({ status: 'ok', message: 'API funcionando correctamentee' });
});

//Rutas de productos
app.use(productRoutes);

// -> 404 - Ruta no encontrada
app.use((req, res, next) => {
  res.status(404).json({ message: `Ruta '${req.originalUrl}' no encontrada` });
});

// -> Middleware global de errores
//Debe tener 4 parámetros para que Express lo detecte como manejador de errores
app.use((err, req, res, next) => {
  console.error(`[ERROR] ${err.message}`);
  res.status(err.status || 500).json({
    error: true,
    message: err.message || 'Error interno del servidor',
  });
});

// -> Sincronizar BD y levantar servidor
async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Conexión a MySQL establecida correctamente.');

    //sync({alter: true}) actualiza la tabla si el modelo cambia sin borrar datos
    await sequelize.sync({ alter: true });
    console.log('Modelos sincronizados con la base de datos.');

    //Datos de ejemplo si la tabla está vacía
    const count = await Product.count();
    if (count === 0) {
      await Product.bulkCreate([
        { name: 'Camiseta Básica', price: 150.00, stock: 20, description: 'Camiseta de algodón 100% en varios colores.', category: 'Ropa', imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400' },
        { name: 'Pantalón Slim', price: 380.00, stock: 15, description: 'Pantalón de mezclilla corte slim fit.', category: 'Ropa', imageUrl: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400' },
        { name: 'Tenis Running', price: 950.00, stock: 8, description: 'Tenis deportivos para correr, suela antiderrapante.', category: 'Calzado', imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400' },
        { name: 'Mochila Urbana', price: 520.00, stock: 12, description: 'Mochila de 30 litros con compartimento para laptop.', category: 'Accesorios', imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400' },
        { name: 'Gorra Ajustable', price: 120.00, stock: 30, description: 'Gorra bordada con ajuste de velcro.', category: 'Accesorios', imageUrl: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=400' },
        { name: 'Sudadera con Capucha', price: 480.00, stock: 0, description: 'Sudadera fleece con capucha forrada.', category: 'Ropa', imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=400' },
        { name: 'Funko Pop Soldier Boy', price: 350.00, stock: 5, description: 'Juguete de la serie de the boys del chico soldado.', category: 'Accesorios', imageUrl: 'https://i5.walmartimages.com/asr/91bfa19e-08b2-4b3b-89d1-033d30105ace.e8bd6ed40ae4d8f7e1549afd85eaaaee.jpeg' }
      ]);
      console.log('Productos de ejemplo insertados.');
    }

    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
      console.log(`Estado de la API:     http://localhost:${PORT}/api/status`);
      console.log(`Productos:            http://localhost:${PORT}/api/products`);
    });
  } catch (err) {
    console.error('Error al iniciar el servidor:', err.message);
    process.exit(1);
  }
}

startServer();
