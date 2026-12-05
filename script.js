
// DATA PRODUK
const products = [
  { id: 1, name: "Beras Premium 5 Kg", price: 75000, emoji: "🍚" },
  { id: 2, name: "Minyak Goreng 2 Liter", price: 38000, emoji: "🛢️" },
  { id: 3, name: "Gula Pasir 1 Kg", price: 18000, emoji: "🍬" },
  { id: 4, name: "Telur Ayam 1 Kg", price: 29000, emoji: "🥚" },
  { id: 5, name: "Mie Instan", price: 3500, emoji: "🍜" },
  { id: 6, name: "Susu Kotak", price: 8000, emoji: "🥛" }
];

// AKUN DEMO
let users = JSON.parse(localStorage.getItem("rifaiUsers")) || [
  {
    name: "Pelanggan Rifai",
    username: "rifai",
    password: "12345"
  }
];

let currentUser = null;
let cart = [];
let orders = [];

// SIMPAN AKUN
function saveUsers() {
  localStorage.setItem("rifaiUsers", JSON.stringify(users));
}

// FORMAT RUPIAH
function rupiah(number) {
  return "Rp" + number.toLocaleString("id-ID");
}

// TAMPILKAN HALAMAN LOGIN
function showLogin() {
  document.getElementById("loginPage").classList.remove("hidden");
  document.getElementById("registerPage").classList.add("hidden");
  document.getElementById("marketPage").classList.add("hidden");
}

// TAMPILKAN HALAMAN DAFTAR
function showRegister() {
  document.getElementById("loginPage").classList.add("hidden");
  document.getElementById("registerPage").classList.remove("hidden");
  document.getElementById("marketPage").classList.add("hidden");
}

// LOGIN PELANGGAN
function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  const user = users.find(u =>
    u.username === username && u.password === password
  );

  if (user) {
    currentUser = user;
    cart = [];
    orders = JSON.parse(
      localStorage.getItem("rifaiOrders_" + user.username)
    ) || [];

    document.getElementById("loginMessage").textContent = "";
    document.getElementById("customerName").textContent = user.name;

    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("registerPage").classList.add("hidden");
    document.getElementById("marketPage").classList.remove("hidden");

    showProducts();
    showCart();
    showOrders();
  } else {
    document.getElementById("loginMessage").textContent =
      "Username atau password salah!";
  }
}

// DAFTAR PELANGGAN
function register() {
  const name = document.getElementById("newName").value.trim();
  const username = document.getElementById("newUsername").value.trim();
  const password = document.getElementById("newPassword").value;

  if (!name || !username || !password) {
    document.getElementById("registerMessage").textContent =
      "Semua kolom harus diisi!";
    return;
  }

  if (password.length < 5) {
    document.getElementById("registerMessage").textContent =
      "Password minimal 5 karakter!";
    return;
  }

  if (users.some(u => u.username === username)) {
    document.getElementById("registerMessage").textContent =
      "Username sudah digunakan!";
    return;
  }

  users.push({ name, username, password });
  saveUsers();

  document.getElementById("registerMessage").textContent =
    "Pendaftaran berhasil! Silakan login.";

  document.getElementById("newName").value = "";
  document.getElementById("newUsername").value = "";
  document.getElementById("newPassword").value = "";

  setTimeout(showLogin, 1200);
}

// TAMPILKAN PRODUK
function showProducts() {
  const container = document.getElementById("productList");

  container.innerHTML = products.map(product => `
    <div class="product">
      <div class="emoji">${product.emoji}</div>
      <h3>${product.name}</h3>
      <p>${rupiah(product.price)}</p>
      <button onclick="addToCart(${product.id})">
        + Keranjang
      </button>
    </div>
  `).join("");
}

// TAMBAH KERANJANG
function addToCart(id) {
  const product = products.find(p => p.id === id);
  const item = cart.find(p => p.id === id);

  if (item) {
    item.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  showCart();
}

// TAMPILKAN KERANJANG
function showCart() {
  const container = document.getElementById("cartItems");

  if (cart.length === 0) {
    container.textContent = "Keranjang masih kosong.";
  } else {
    container.innerHTML = cart.map(item => `
      <div class="cart-item">
        <span>${item.emoji} ${item.name}</span>
        <span>${item.quantity} x ${rupiah(item.price)}</span>
        <button class="remove" onclick="removeCart(${item.id})">
          Hapus
        </button>
      </div>
    `).join("");
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  document.getElementById("totalPrice").textContent = rupiah(total);
}

// HAPUS PRODUK DARI KERANJANG
function removeCart(id) {
  cart = cart.filter(item => item.id !== id);
  showCart();
}

// CHECKOUT
function checkout() {
  if (!currentUser) return;

  if (cart.length === 0) {
    alert("Keranjang belanja masih kosong!");
    return;
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  const order = {
    date: new Date().toLocaleString("id-ID"),
    items: cart.map(item => ({ ...item })),
    total: total
  };

  orders.unshift(order);

  localStorage.setItem(
    "rifaiOrders_" + currentUser.username,
    JSON.stringify(orders)
  );

  alert("Pesanan berhasil dibuat! Total: " + rupiah(total));

  cart = [];
  showCart();
  showOrders();
}

// RIWAYAT PESANAN
function showOrders() {
  const container = document.getElementById("orderHistory");

  if (orders.length === 0) {
    container.textContent = "Belum ada pesanan.";
    return;
  }

  container.innerHTML = orders.map((order, index) => `
    <div class="cart-item">
      <span>Pesanan #${orders.length - index}<br>
      ${order.date}</span>
      <strong>${rupiah(order.total)}</strong>
    </div>
  `).join("");
}

// LOGOUT
function logout() {
  currentUser = null;
  cart = [];
  orders = [];

  document.getElementById("username").value = "";
  document.getElementById("password").value = "";

  showLogin();
}
// MENDAFTARKAN SERVICE WORKER
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .then(() => {
        console.log("Service Worker berhasil dijalankan!");
      })
      .catch(error => {
        console.log("Service Worker gagal:", error);
      });
  });
}