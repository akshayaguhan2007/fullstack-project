const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');
const { authMiddleware, adminOnly } = require('../middleware/auth');

// Valid state transitions
const TRANSITIONS = {
  PENDING:    ['ACCEPTED', 'CANCELLED'],
  ACCEPTED:   ['PREPARING', 'CANCELLED'],
  PREPARING:  ['READY'],
  READY:      ['PICKED_UP'],
  PICKED_UP:  ['DELIVERED'],
};

router.post('/', async (req, res) => {
  try {
    const { customerName, customerEmail, total, items, deliveryAddress, userId } = req.body;
    const newOrder = await prisma.order.create({
      data: {
        customerName, customerEmail, total, deliveryAddress,
        userId: userId || null,
        status: 'PENDING',
        items: { create: items.map(item => ({ quantity: item.quantity, menuItem: { connect: { id: item.menuItemId } } })) }
      },
      include: { items: { include: { menuItem: true } } }
    });
    req.app.get('io')?.emit('order:new', newOrder);
    res.status(201).json(newOrder);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

router.get('/', async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: { items: { include: { menuItem: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// State machine: PATCH /api/orders/:id/status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status: newStatus } = req.body;
    const order = await prisma.order.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const allowed = TRANSITIONS[order.status] || [];
    if (!allowed.includes(newStatus)) {
      return res.status(400).json({ error: `Cannot transition from ${order.status} to ${newStatus}` });
    }

    const updated = await prisma.order.update({
      where: { id: order.id },
      data: { status: newStatus },
      include: { items: { include: { menuItem: true } } }
    });
    req.app.get('io')?.emit(`order:${order.id}:status`, updated);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

module.exports = router;
