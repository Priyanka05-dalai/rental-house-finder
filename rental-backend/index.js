const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// In-memory stores
let users = [];

let locations = [
  'Bhubaneswar', 'Cuttack', 'Puri', 'Sambalpur', 'Rourkela',
  'Berhampur', 'Balasore', 'Baripada', 'Jharsuguda', 'Angul'
];

let titles = [
  'Spacious 2BHK', 'Cozy Studio', 'Luxury Villa', 'Furnished Apartment',
  'Family Home', 'Modern PG', 'Bachelors Stay', 'Girls Hostel',
  'Boys Hostel', 'Near College Flat'
];

let houses = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  title: titles[i % titles.length],
  location: locations[i % locations.length],
  price: Math.floor(Math.random() * 10000) + 5000,
  email: 'demo@example.com',
  image: `https://source.unsplash.com/400x300/?house,home,villa,apartment,realestate,interior,odisha&sig=${i + 1}`
}));

let rentalHistory = [
  { id: 1, email: 'demo@example.com', houseTitle: 'Cozy House', date: '2024-12-10', status: 'Completed' },
  { id: 2, email: 'demo@example.com', houseTitle: 'Modern Apartment', date: '2025-01-15', status: 'Cancelled' },
  { id: 50, email: 'demo@example.com', houseTitle: 'Unit 4 Girls PG', date: '2024-12-02', status: 'Completed' },
];

// -------------------- ROUTES --------------------

// Signup
app.post('/signup', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  const existingUser = users.find((u) => u.email === email);
  if (existingUser) {
    return res.status(409).json({ message: 'User already exists' });
  }
  users.push({ name, email, password });
  return res.status(200).json({ token: 'demo-token' });
});

// Login
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  return res.status(200).json({ token: 'demo-token' });
});

// Post new house listing
app.post('/api/houses', (req, res) => {
  try {
    const {
      title, location, price, email,
      propertyType, bedrooms, bathrooms, notes, images, amenities
    } = req.body;

    if (!title || !location || !price || !email) {
      return res.status(400).json({ message: 'All required fields missing' });
    }

    const newHouse = {
      id: houses.length + 1,
      title,
      location,
      price,
      email,
      propertyType,
      bedrooms,
      bathrooms,
      notes,
      images: images || [],
      amenities: amenities || {},
      image: `https://source.unsplash.com/400x300/?house,villa,odisha&sig=${houses.length + 1}`
    };

    houses.push(newHouse);
    console.log('✅ House posted:', newHouse);
    res.status(201).json(newHouse);
  } catch (err) {
    console.error('❌ Server Error in POST /api/houses:', err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// ✅ All houses
app.get('/api/houses', (req, res) => {
  res.json(houses);
});

// ✅ My listings
app.get('/api/my-houses', (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ message: 'Email is required' });
  const userHouses = houses.filter((h) => h.email === email);
  res.json(userHouses);
});

// ✅ Rental history
app.get('/api/rental-history', (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ message: 'Email is required' });
  const history = rentalHistory.filter((r) => r.email === email);
  res.json(history);
});

// -------------------- START SERVER --------------------
app.listen(3000, () => {
  console.log('✅ Server running on http://192.168.1.11:3000');
});
