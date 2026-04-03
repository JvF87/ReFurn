require('dotenv').config();
const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');
const path = require('path');

const db = new Database(path.join(__dirname, 'refurn.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Ensure tables exist
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT DEFAULT '',
    full_name TEXT NOT NULL,
    phone TEXT DEFAULT '',
    city TEXT DEFAULT '',
    is_guest INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS listings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    category TEXT NOT NULL,
    condition TEXT NOT NULL,
    dimensions TEXT DEFAULT '',
    asking_price REAL DEFAULT 0,
    location TEXT DEFAULT '',
    status TEXT DEFAULT 'pending',
    appraisal_price REAL DEFAULT NULL,
    appraisal_notes TEXT DEFAULT NULL,
    resale_price REAL DEFAULT NULL,
    images TEXT DEFAULT '[]',
    collection_window TEXT DEFAULT 'Flexible',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
  CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    listing_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT DEFAULT '',
    message TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (listing_id) REFERENCES listings(id)
  );
`);

async function seed() {
  console.log('Seeding ReFurn database...');

  // Clear existing data
  db.exec('DELETE FROM enquiries');
  db.exec('DELETE FROM listings');
  db.exec('DELETE FROM users');

  // Create demo users
  const hash = await bcrypt.hash('password123', 10);
  const users = [
    { email: 'sarah@example.com', full_name: 'Sarah Mokoena', phone: '082 123 4567', city: 'Cape Town' },
    { email: 'james@example.com', full_name: 'James van der Berg', phone: '083 234 5678', city: 'Johannesburg' },
    { email: 'priya@example.com', full_name: 'Priya Naidoo', phone: '084 345 6789', city: 'Durban' },
  ];

  const insertUser = db.prepare('INSERT INTO users (email, password_hash, full_name, phone, city) VALUES (?, ?, ?, ?, ?)');
  const userIds = users.map(u => insertUser.run(u.email, hash, u.full_name, u.phone, u.city).lastInsertRowid);

  // Sample listings
  const listings = [
    {
      title: 'Mid-Century Walnut Dining Table',
      description: 'Beautiful solid walnut dining table from the 1960s. Seats 6 comfortably. Minor surface wear consistent with age. Original tapered legs in excellent condition.',
      category: 'Table', condition: 'Good', dimensions: '180 x 90 x 75 cm',
      asking_price: 8500, location: 'Woodstock, Cape Town', status: 'listed', resale_price: 7200,
    },
    {
      title: 'Scandinavian Leather Armchair',
      description: 'Genuine leather armchair with solid oak frame. Cognac brown leather with beautiful patina. Very comfortable, perfect for a reading nook.',
      category: 'Chair', condition: 'Excellent', dimensions: '75 x 80 x 85 cm',
      asking_price: 6000, location: 'Sandton, Johannesburg', status: 'listed', resale_price: 5500,
    },
    {
      title: 'Reclaimed Oregon Pine Bookshelf',
      description: 'Handcrafted bookshelf made from reclaimed Oregon pine. Five adjustable shelves. Warm honey finish. A statement piece for any room.',
      category: 'Shelving', condition: 'Excellent', dimensions: '120 x 35 x 200 cm',
      asking_price: 4500, location: 'Stellenbosch', status: 'listed', resale_price: 3800,
    },
    {
      title: 'Victorian Mahogany Wardrobe',
      description: 'Stunning Victorian-era wardrobe in solid mahogany. Full-length mirror on door. Includes hanging rail and two drawers. Some restoration to handles.',
      category: 'Wardrobe', condition: 'Good', dimensions: '110 x 60 x 190 cm',
      asking_price: 12000, location: 'Rosebank, Johannesburg', status: 'listed', resale_price: 9500,
    },
    {
      title: 'Modern 3-Seater Linen Sofa',
      description: 'Contemporary linen sofa in a warm oatmeal colour. Removable and washable covers. Deep seating. Purchased 2 years ago, well maintained.',
      category: 'Sofa', condition: 'Good', dimensions: '220 x 95 x 80 cm',
      asking_price: 9000, location: 'Umhlanga, Durban', status: 'listed', resale_price: 6800,
    },
    {
      title: 'Industrial Steel Coffee Table',
      description: 'Raw steel frame with reclaimed timber top. Compact size perfect for apartments. Shows some character marks on the wood — adds to the charm.',
      category: 'Table', condition: 'Fair', dimensions: '100 x 60 x 45 cm',
      asking_price: 2200, location: 'Observatory, Cape Town', status: 'listed', resale_price: 1800,
    },
    {
      title: 'Vintage Teak Sideboard',
      description: 'Classic 1970s teak sideboard with sliding doors and internal shelving. Original brass handles. A few light scratches on the top surface.',
      category: 'Shelving', condition: 'Good', dimensions: '160 x 45 x 80 cm',
      asking_price: 7000, location: 'Pretoria East', status: 'listed', resale_price: 5800,
    },
    {
      title: 'Velvet Wingback Chair — Emerald',
      description: 'Luxurious emerald green velvet wingback chair. Button-tufted back with brass stud detail. A showpiece for any living room.',
      category: 'Chair', condition: 'Excellent', dimensions: '70 x 75 x 110 cm',
      asking_price: 5500, location: 'Gardens, Cape Town', status: 'listed', resale_price: 4200,
    },
    {
      title: 'Solid Oak King Bed Frame',
      description: 'Handcrafted solid oak bed frame. King size with slatted base included. Minimal Scandinavian design. Some assembly required.',
      category: 'Bed', condition: 'Good', dimensions: '210 x 185 x 95 cm',
      asking_price: 11000, location: 'Bryanston, Johannesburg', status: 'listed', resale_price: 8500,
    },
    {
      title: 'Farmhouse Pine Dining Table',
      description: 'Rustic farmhouse-style dining table in solid pine. Seats 8. Charming distressed finish with sturdy turned legs.',
      category: 'Table', condition: 'Fair', dimensions: '200 x 100 x 76 cm',
      asking_price: 5000, location: 'Stellenbosch', status: 'listed', resale_price: 3500,
    },
    {
      title: 'Art Deco Mirrored Cabinet',
      description: 'Elegant Art Deco drinks cabinet with mirrored interior. Glass shelves with LED strip lighting. Chrome handles and trim.',
      category: 'Shelving', condition: 'Excellent', dimensions: '90 x 40 x 130 cm',
      asking_price: 8000, location: 'Waterfall, Pretoria', status: 'listed', resale_price: 6500,
    },
    {
      title: 'Chesterfield 2-Seater Sofa',
      description: 'Classic Chesterfield in deep burgundy leather. Tufted back and rolled arms. Well-loved with character — one small repair on the left arm.',
      category: 'Sofa', condition: 'Needs Work', dimensions: '170 x 85 x 75 cm',
      asking_price: 3500, location: 'Berea, Durban', status: 'listed', resale_price: 2200,
    },
  ];

  const insertListing = db.prepare(`
    INSERT INTO listings (user_id, title, description, category, condition, dimensions, asking_price, location, status, resale_price, images, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?))
  `);

  listings.forEach((l, i) => {
    const userId = userIds[i % userIds.length];
    const images = JSON.stringify([
      `https://picsum.photos/800/600?random=${i * 3 + 1}`,
      `https://picsum.photos/800/600?random=${i * 3 + 2}`,
      `https://picsum.photos/800/600?random=${i * 3 + 3}`,
    ]);
    const daysAgo = `-${Math.floor(Math.random() * 30)} days`;
    insertListing.run(userId, l.title, l.description, l.category, l.condition, l.dimensions, l.asking_price, l.location, l.status, l.resale_price, images, daysAgo);
  });

  console.log(`Seeded ${users.length} users and ${listings.length} listings.`);
  console.log('Demo login: sarah@example.com / password123');
  console.log('Admin password: refurn2025');
}

seed().catch(console.error);
