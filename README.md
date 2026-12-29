# TECHMART – Smart Electronics Store

A responsive mini e-commerce storefront built with HTML5, CSS3 and vanilla JavaScript. The product catalogue is rendered from `js/products.js`; cart data persists in the browser's LocalStorage. Checkout is a demo preview only and never requests payment information.

## Project structure

```text
mini-ecommerce-app/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   ├── products.js
│   ├── cart.js
│   └── app.js
└── assets/
    ├── images/
    └── logo.png
```

Product photography is loaded from Unsplash. Google Fonts and Font Awesome are loaded from their CDNs, so those visuals require an internet connection.

## Run in VS Code

1. Open this project folder in Visual Studio Code.
2. Install the **Live Server** extension if it is not already installed.
3. Open `index.html`, then select **Go Live** in the status bar (or right-click the file and choose **Open with Live Server**).
4. The storefront opens in your browser. The cart is saved to LocalStorage in that browser.

## Features

- Search by product name, filter by category and sort prices in either direction.
- Add products, change quantities and remove individual items.
- Automatic subtotal, item-count and delivery calculations (₹99 delivery below ₹5,000; free above).
- Checkout order preview and successful demo-order confirmation.
- Responsive navigation, cart drawer, toast feedback and back-to-top control.

No build step, framework, server API or payment gateway is required.