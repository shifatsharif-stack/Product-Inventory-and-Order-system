// =====================================================================
//  db.js  -  shared code used by every page
//  The "database" is the browser's localStorage (no server needed).
//  Each table is stored as a list (array) of objects, like the schema.
//  Tables: users, suppliers, products, orders, order_items
// =====================================================================

// ---------- tiny helper functions ----------
function loadData(key) {                    // READ a table from localStorage
  return JSON.parse(localStorage.getItem(key) || "[]");
}
function saveData(key, list) {              // SAVE a table to localStorage
  localStorage.setItem(key, JSON.stringify(list));
}
function nextId(list) {                     // auto-increment id (biggest id + 1)
  let max = 0;
  list.forEach(function (item) { if (item.id > max) max = item.id; });
  return max + 1;
}
function escapeHtml(text) {                 // stops users from typing HTML into our pages
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// ---------- sample (seed) data: created automatically the first time ----------
function initData() {
  if (localStorage.getItem("users")) return;    // data already exists

  saveData("users", [
    { id: 1, full_name: "Admin User", email: "admin@example.com", password: "admin123", role: "admin", phone: "01700000000", address: "Dhaka" },
    { id: 2, full_name: "Test Customer", email: "customer@example.com", password: "customer123", role: "customer", phone: "01800000000", address: "House 1, Road 2, Dhaka" }
  ]);
  saveData("suppliers", [
    { id: 1, name: "Alpha Traders", contact_person: "Rahim Uddin", phone: "01711111111", email: "alpha@mail.com" },
    { id: 2, name: "Beta Supplies", contact_person: "Karim Hasan", phone: "01722222222", email: "beta@mail.com" },
    { id: 3, name: "Gamma Wholesale", contact_person: "Salma Akter", phone: "01733333333", email: "gamma@mail.com" }
  ]);
  saveData("products", [
    { id: 1, supplier_id: 1, name: "Wireless Mouse", sku: "SKU-001", category: "Electronics", price: 500, stock_quantity: 40, min_stock_threshold: 5 },
    { id: 2, supplier_id: 1, name: "USB Keyboard", sku: "SKU-002", category: "Electronics", price: 850, stock_quantity: 3, min_stock_threshold: 5 },   // low stock
    { id: 3, supplier_id: 2, name: "Notebook A5", sku: "SKU-003", category: "Stationery", price: 120, stock_quantity: 100, min_stock_threshold: 20 },
    { id: 4, supplier_id: 2, name: "Ball Pen (Box)", sku: "SKU-004", category: "Stationery", price: 250, stock_quantity: 5, min_stock_threshold: 10 },  // low stock
    { id: 5, supplier_id: 3, name: "Desk Lamp", sku: "SKU-005", category: "Home", price: 640, stock_quantity: 15, min_stock_threshold: 5 },
    { id: 6, supplier_id: 3, name: "Water Bottle", sku: "SKU-006", category: "Home", price: 330, stock_quantity: 0, min_stock_threshold: 5 }        // out of stock
  ]);
  saveData("orders", []);
  saveData("order_items", []);
}
initData();

// ---------- login session ----------
// After a successful login we store the user in localStorage as "currentUser".
function getCurrentUser() {
  const text = localStorage.getItem("currentUser");
  return text ? JSON.parse(text) : null;
}

// Call at the top of a protected page. Sends the user away if not allowed.
//   requireLogin("admin")    -> only admins may open the page
//   requireLogin("customer") -> only customers may open the page
function requireLogin(role) {
  const user = getCurrentUser();
  if (!user) {                                    // not logged in -> login page
    window.location.href = "login.html";
    return null;
  }
  if (role && user.role !== role) {               // wrong role -> own dashboard
    window.location.href = (user.role === "admin") ? "admin_dashboard.html" : "customer_dashboard.html";
    return null;
  }
  return user;
}

function logout() {
  localStorage.removeItem("currentUser");
  setFlash("You have been logged out.", "success");
  window.location.href = "login.html";
}

// ---------- messages (success / error boxes) ----------
function showMessage(text, type) {
  document.getElementById("message").innerHTML = '<div class="msg ' + type + '">' + escapeHtml(text) + '</div>';
}
function setFlash(text, type) {                   // remember a message for the NEXT page
  sessionStorage.setItem("flash", JSON.stringify({ text: text, type: type }));
}
function showFlash() {
  const flash = sessionStorage.getItem("flash");
  if (flash) {
    const f = JSON.parse(flash);
    showMessage(f.text, f.type);
    sessionStorage.removeItem("flash");
  }
}

// ---------- navigation bar (different links for guest / admin / customer) ----------
function renderNav() {
  const user = getCurrentUser();
  let html = '<div class="logo">[ LOGO ] InventoryApp</div>';
  if (!user) {
    html += '<a href="login.html">Login</a><a href="register.html">Register</a>';
  } else if (user.role === "admin") {
    html += '<span>Admin: ' + escapeHtml(user.full_name) + '</span>' +
            '<a href="admin_dashboard.html">Dashboard</a><a href="admin_orders.html">All Orders</a>' +
            '<a href="#" onclick="logout()">Logout</a>';
  } else {
    html += '<span>Hi, ' + escapeHtml(user.full_name) + '</span>' +
            '<a href="customer_dashboard.html">Products</a><a href="my_orders.html">My Orders</a>' +
            '<a href="#" onclick="logout()">Logout</a>';
  }
  document.getElementById("navbar").innerHTML = html;
  showFlash();
}
