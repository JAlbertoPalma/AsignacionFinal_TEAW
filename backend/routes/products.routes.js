// routes/products.routes.js — Rutas CRUD de productos
const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// -> GET /api/products
//Devuelve todos los productos. Soporta filtro por categoría: ?category=Ropa
router.get('/api/products', async (req, res, next) => {
  try {
    const where = {};
    if (req.query.category) {
      where.category = req.query.category;
    }
    const products = await Product.findAll({ where, order: [['createdAt', 'DESC']] });
    res.json(products);
  } catch (err) {
    next(err);
  }
});

//  -> GET /api/products/:id
router.get('/api/products/:id', async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      const error = new Error('Producto no encontrado');
      error.status = 404;
      return next(error);
    }
    res.json(product);
  } catch (err) {
    next(err);
  }
});

// -> POST /api/products
router.post('/api/products', async (req, res, next) => {
  try {
    const { name, price, stock, description, category, imageUrl } = req.body;
    if (!name || price === undefined) {
      const error = new Error('Los campos "name" y "price" son obligatorios');
      error.status = 400;
      return next(error);
    }
    const product = await Product.create({ name, price, stock, description, category, imageUrl });
    res.status(201).json(product);
  } catch (err) {
    // Errores de validación de Sequelize
    if (err.name === 'SequelizeValidationError') {
      err.status = 400;
      err.message = err.errors.map(e => e.message).join(', ');
    }
    next(err);
  }
});

// -> PUT /api/products/:id
router.put('/api/products/:id', async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      const error = new Error('Producto no encontrado');
      error.status = 404;
      return next(error);
    }
    const { name, price, stock, description, category, imageUrl } = req.body;
    await product.update({ name, price, stock, description, category, imageUrl });
    res.json(product);
  } catch (err) {
    if (err.name === 'SequelizeValidationError') {
      err.status = 400;
      err.message = err.errors.map(e => e.message).join(', ');
    }
    next(err);
  }
});

// -> DELETE /api/products/:id
router.delete('/api/products/:id', async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      const error = new Error('Producto no encontrado');
      error.status = 404;
      return next(error);
    }
    await product.destroy();
    res.json({ message: 'Producto eliminado correctamente' });
  } catch (err) {
    next(err);
  }
});

// -> GET /api/stats
//Estadísticas simples del catálogo
router.get('/api/stats', async (req, res, next) => {
  try {
    const total = await Product.count();
    const inStock = await Product.count({ where: { stock: { [require('sequelize').Op.gt]: 0 } } });
    const outOfStock = total - inStock;

    //Precio promedio
    const result = await Product.findOne({
      attributes: [
        [require('sequelize').fn('AVG', require('sequelize').col('price')), 'avgPrice'],
        [require('sequelize').fn('SUM', require('sequelize').col('stock')), 'totalStock'],
      ],
    });
    res.json({
      totalProducts: total,
      inStock,
      outOfStock,
      avgPrice: parseFloat(result.dataValues.avgPrice || 0).toFixed(2),
      totalStock: parseInt(result.dataValues.totalStock || 0),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
