const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');

router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const items = await prisma.menuItem.findMany({
      where: category ? { category } : undefined,
      orderBy: { category: 'asc' }
    });
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch menu items' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, description, price, imageUrl, category, isBestSeller } = req.body;
    const newItem = await prisma.menuItem.create({
      data: { name, description, price: parseFloat(price), imageUrl, category, isBestSeller: isBestSeller || false }
    });
    res.status(201).json(newItem);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create menu item' });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const data = {};
    const allowed = ['name', 'description', 'price', 'imageUrl', 'category', 'inStock', 'isBestSeller'];
    allowed.forEach(k => { if (req.body[k] !== undefined) data[k] = req.body[k]; });
    if (data.price) data.price = parseFloat(data.price);
    const updated = await prisma.menuItem.update({ where: { id: parseInt(req.params.id) }, data });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update menu item' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.menuItem.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete menu item' });
  }
});

module.exports = router;
