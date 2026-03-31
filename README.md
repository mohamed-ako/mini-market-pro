# 🛒 Mini Market Pro
**A Modern Management System for Small Retail Businesses**

Mini Market Pro is a high-performance web application designed to streamline inventory management, sales tracking, and business analytics. Built with **React.js** and **Firebase**, it offers a responsive, data-driven experience for both administrators and staff.

---
## 🔗 Live Demo
Check out the live application here: **[Mini Market Pro Live](https://gen-lang-client-0710040336.web.app/)**
---

## ✨ Key Features

### 📦 Inventory & Product Management
* **Full CRUD:** Add, edit, and delete products with real-time stock updates.
* **Smart Filtering:** Search by product name or filter by category instantly.
* **Low Stock Alerts:** Automated visual cues for items running out of stock.

### 🛒 Sales & Profit Logic
* **Fast Checkout:** Autocomplete search for rapid product selection.
* **Automatic Math:** The system calculates total profit per sale based on `(Selling Price - Purchase Price) * Quantity`.
* **Stock Sync:** Inventory levels decrease automatically upon every completed sale.

### 🔐 Security & User Roles
* **Role-Based Access Control (RBAC):** * **Admin:** Full access to the Dashboard, profit analytics, and category management.
    * **User:** Can process sales and view products but restricted from sensitive financial data.
* **Firebase Auth:** Secure login and protected routes.

### 📊 Advanced Analytics (Dashboard)
* **Best Sellers:** Custom logic to identify products with the highest sales volume and profit generation.
* **Financial Reports:** Visualized charts for daily sales and monthly profit trends.

### 🎨 Modern UI/UX
* **Theme Support:** Fully functional **Light** and **Dark** modes.
* **Responsive Design:** Optimized for Desktop sidebars and Mobile bottom-navigation.

---

## 🛠️ Tech Stack

* **Frontend:** React.js, Tailwind CSS (or Bootstrap), Context API / Redux Toolkit.
* **Backend:** Firebase (Firestore NoSQL Database).
* **Authentication:** Firebase Auth.
* **Deployment:** Vercel / Firebase Hosting.
