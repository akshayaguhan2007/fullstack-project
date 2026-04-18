const prisma = require('./src/prismaClient');
const bcrypt = require('bcryptjs');

async function main() {
  // Seed admin user
  const adminExists = await prisma.user.findUnique({ where: { email: 'admin@foodieapp.com' } });
  if (!adminExists) {
    await prisma.user.create({
      data: {
        name: 'Admin',
        email: 'admin@foodieapp.com',
        password: await bcrypt.hash('admin123', 10),
        role: 'ADMIN'
      }
    });
    console.log('Admin user created: admin@foodieapp.com / admin123');
  }

  // Seed menu items
  const count = await prisma.menuItem.count();
  if (count === 0) {
    console.log('Seeding menu...');
    await prisma.menuItem.createMany({
      data: [
        { name: 'Gourmet Burger', description: 'Juicy beef patty with premium cheese and secret sauce.', price: 12.99, imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=60', category: 'Mains', isBestSeller: true },
        { name: 'Margherita Pizza', description: 'Classic Italian pizza with fresh basil and mozzarella.', price: 14.50, imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=500&q=60', category: 'Mains' },
        { name: 'Caesar Salad', description: 'Crisp romaine, parmesan, croutons and caesar dressing.', price: 8.99, imageUrl: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=500&q=60', category: 'Starters' },
        { name: 'Garlic Bread', description: 'Toasted sourdough with herb butter.', price: 4.99, imageUrl: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=500&q=60', category: 'Starters' },
        { name: 'Chocolate Lava Cake', description: 'Warm chocolate cake with a molten center.', price: 7.50, imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=500&q=60', category: 'Desserts', isBestSeller: true },
      ]
    });
    console.log('Menu seeded.');
  }
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
