const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());


let products = [
  { id: 1, title: 'Tomato', price: 20, description: 'Fresh vegetables', category: 'vegetables', image: 'assets/vegetables.png' },
  { id: 2, title: 'Apple', price: 50, description: 'Fresh Fruits', category: 'Fruits', image: 'assets/Apple.png' },
  { id: 3, title: 'Iphone', price: 1000, description: 'Excellent Features', category: 'Electronic', image: 'assets/Iphone.png' }
];
let categories = ['clothing', 'shoes', 'accessories'];
let carts = [];


app.get('/products', (req, res) => {
  const { category } = req.query;
  if (category) {
    return res.json(products.filter(p => p.category === category));
  }
  res.json(products);
});

app.get('/products/categories', (req, res) => {
  res.json(categories);
});

app.get('/products/:id', (req, res) => {
  const product = products.find(p => p.id == req.params.id);
  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json(product);
});

app.post('/products', (req, res) => {
  const { title, price, description, category, image } = req.body;
  const id = products.length ? products[products.length - 1].id + 1 : 1;
  const newProduct = { id, title, price, description, category, image };
  products.push(newProduct);
  res.status(201).json(newProduct);
});

app.put('/products/:id', (req, res) => {
  const idx = products.findIndex(p => p.id == req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  products[idx] = { ...products[idx], ...req.body };
  res.json(products[idx]);
});

app.delete('/products/:id', (req, res) => {
  const idx = products.findIndex(p => p.id == req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const deleted = products.splice(idx, 1);
  res.json(deleted[0]);
});


app.get('/carts', (req, res) => {
  res.json(carts);
});

app.post('/carts', (req, res) => {
  const { productId, quantity } = req.body;
  carts.push({ productId, quantity });
  res.status(201).json({ productId, quantity });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
