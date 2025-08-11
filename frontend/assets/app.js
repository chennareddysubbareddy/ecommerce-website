const API_URL = 'http://localhost:3000';
const productList = document.getElementById('productList');
const categorySelect = document.getElementById('categorySelect');
const addProductForm = document.getElementById('addProductForm');
const messageDiv = document.getElementById('message');
const cartDiv = document.getElementById('cart');

let products = [];
let cart = [];

function showMessage(msg, isError = false) {
  messageDiv.textContent = msg;
  messageDiv.style.color = isError ? 'red' : 'green';
  setTimeout(() => (messageDiv.textContent = ''), 2000);
}

function renderProducts(list) {
  productList.innerHTML = '';
  list.forEach(product => {
    const div = document.createElement('div');
    div.className = 'product';
    div.innerHTML = `<strong>${product.title}</strong> - $${product.price}
      <button onclick="showDetails(${product.id})">Details</button>
      <button onclick="addToCart(${product.id})">Add to Cart</button>
      <button onclick="deleteProduct(${product.id})">Delete</button>`;
    productList.appendChild(div);
  });
}

function fetchProducts(category = '') {
  let url = API_URL + '/products';
  if (category) url += `?category=${category}`;
  fetch(url)
    .then(res => res.json())
    .then(data => {
      products = data;
      renderProducts(products);
    });
}

function fetchCategories() {
  fetch(API_URL + '/products/categories')
    .then(res => res.json())
    .then(categories => {
      categorySelect.innerHTML = '<option value="">All</option>';
      categories.forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = cat;
        categorySelect.appendChild(opt);
      });
    });
}

categorySelect.addEventListener('change', e => {
  fetchProducts(e.target.value);
});

addProductForm.addEventListener('submit', e => {
  e.preventDefault();
  const title = document.getElementById('newTitle').value;
  const price = +document.getElementById('newPrice').value;
  const description = document.getElementById('newDescription').value;
  const category = document.getElementById('newCategory').value;
  const image = document.getElementById('newImage').value;
  fetch(API_URL + '/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, price, description, category, image })
  })
    .then(res => res.json())
    .then(product => {
      showMessage('Product added!');
      fetchProducts();
      addProductForm.reset();
    });
});

function showDetails(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  productList.innerHTML = `<div>
    <h3>${product.title}</h3>
    <img src="${product.image || ''}" alt="${product.title}" style="max-width:100px;">
    <p>${product.description}</p>
    <p>Price: $${product.price}</p>
    <button onclick="editProduct(${product.id})">Edit</button>
    <button onclick="fetchProducts()">Back</button>
  </div>`;
}

function editProduct(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  productList.innerHTML = `<form id="editForm">
    <input type="text" id="editTitle" value="${product.title}" required>
    <input type="number" id="editPrice" value="${product.price}" required>
    <input type="text" id="editDescription" value="${product.description}" required>
    <input type="text" id="editCategory" value="${product.category}" required>
    <input type="text" id="editImage" value="${product.image || ''}">
    <button type="submit">Save</button>
    <button type="button" onclick="fetchProducts()">Cancel</button>
  </form>`;
  document.getElementById('editForm').addEventListener('submit', function(e) {
    e.preventDefault();
    fetch(API_URL + '/products/' + id, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: document.getElementById('editTitle').value,
        price: +document.getElementById('editPrice').value,
        description: document.getElementById('editDescription').value,
        category: document.getElementById('editCategory').value,
        image: document.getElementById('editImage').value
      })
    })
      .then(res => res.json())
      .then(() => {
        showMessage('Product updated!');
        fetchProducts();
      });
  });
}

function deleteProduct(id) {
  fetch(API_URL + '/products/' + id, { method: 'DELETE' })
    .then(res => res.json())
    .then(() => {
      showMessage('Product deleted!');
      fetchProducts();
    });
}

function addToCart(id) {
  fetch(API_URL + '/carts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId: id, quantity: 1 })
  })
    .then(res => res.json())
    .then(() => {
      showMessage('Added to cart!');
      fetchCart();
    });
}

function fetchCart() {
  fetch(API_URL + '/carts')
    .then(res => res.json())
    .then(items => {
      cartDiv.innerHTML = '';
      if (!items.length) {
        cartDiv.textContent = 'Cart is empty.';
        return;
      }
      items.forEach(item => {
        const prod = products.find(p => p.id === item.productId);
        if (prod) {
          const div = document.createElement('div');
          div.textContent = `${prod.title} x${item.quantity}`;
          cartDiv.appendChild(div);
        }
      });
    });
}

fetchCategories();
fetchProducts();
fetchCart();
