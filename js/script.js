/* =========================================
   ZESTYRA - JAVASCRIPT LOGIC
   ========================================= */

// Select DOM Elements
const menu = document.querySelector('#menu-bars');
const navbar = document.querySelector('.navbar');
const header = document.querySelector('.header');
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('header .navbar a');

// Toggle Mobile Menu
menu.onclick = () => {
  menu.classList.toggle('fa-times');
  navbar.classList.toggle('active');
};

// Cart Management System
let cart = [];
const deliveryFee = 40;
const platformFee = 5; // Platform fee
const taxRate = 0.05; // 5% tax
let discountAmount = 0;
let promoApplied = false;

// Promo codes
const promoCodes = {
  'SAVE10': 10, // 10% discount
  'SAVE50': 50, // ₹50 off
  'WELCOME': 15 // 15% discount
};

// Recommended items that go well with each dish
const recommendations = {
  'Tasty Burger': [
    { name: 'Fried Chicken', price: 249, image: 'images/dish-2.png' },
    { name: 'Healthy Salad', price: 199, image: 'images/dish-6.png' },
    { name: 'Delicious Cake', price: 199, image: 'images/dish-5.png' }
  ],
  'Fried Chicken': [
    { name: 'Tasty Burger', price: 159, image: 'images/dish-1.png' },
    { name: 'Spicy Noodles', price: 249, image: 'images/dish-1.png' },
    { name: 'Healthy Salad', price: 199, image: 'images/dish-6.png' }
  ],
  'Roast Chicken': [
    { name: 'Healthy Salad', price: 199, image: 'images/dish-6.png' },
    { name: 'Hot Pizza', price: 399, image: 'images/dish-4.png' },
    { name: 'Spicy Noodles', price: 249, image: 'images/dish-1.png' }
  ],
  'Hot Pizza': [
    { name: 'Fried Chicken', price: 249, image: 'images/dish-2.png' },
    { name: 'Healthy Salad', price: 199, image: 'images/dish-6.png' },
    { name: 'Delicious Cake', price: 199, image: 'images/dish-5.png' }
  ],
  'Delicious Cake': [
    { name: 'Hot Pizza', price: 399, image: 'images/dish-4.png' },
    { name: 'Tasty Burger', price: 159, image: 'images/dish-1.png' },
    { name: 'Fried Chicken', price: 249, image: 'images/dish-2.png' }
  ],
  'Healthy Salad': [
    { name: 'Roast Chicken', price: 299, image: 'images/dish-3.png' },
    { name: 'Hot Pizza', price: 399, image: 'images/dish-4.png' },
    { name: 'Spicy Noodles', price: 249, image: 'images/dish-1.png' }
  ],
  'Spicy Noodles': [
    { name: 'Fried Chicken', price: 249, image: 'images/dish-2.png' },
    { name: 'Crispy Chicken', price: 299, image: 'images/dish-2.png' },
    { name: 'Healthy Salad', price: 199, image: 'images/dish-6.png' }
  ],
  'Crispy Chicken': [
    { name: 'Tasty Burger', price: 159, image: 'images/dish-1.png' },
    { name: 'Spicy Noodles', price: 249, image: 'images/dish-1.png' },
    { name: 'Hot Pizza', price: 399, image: 'images/dish-4.png' }
  ],
  'Delicious Pizza': [
    { name: 'Cold Drinks', price: 79, image: 'images/menu-5.jpg' },
    { name: 'Cheese Burger', price: 199, image: 'images/menu-2.jpg' },
    { name: 'Tasty Sweets', price: 129, image: 'images/menu-6.jpg' }
  ],
  'Cheese Burger': [
    { name: 'Cold Drinks', price: 79, image: 'images/menu-5.jpg' },
    { name: 'Delicious Pizza', price: 299, image: 'images/menu-1.jpg' },
    { name: 'Vanilla Ice Cream', price: 99, image: 'images/menu-4.jpg' }
  ],
  'Fluffy Pancakes': [
    { name: 'Vanilla Ice Cream', price: 99, image: 'images/menu-4.jpg' },
    { name: 'Chocolate Dessert', price: 159, image: 'images/menu-8.jpg' },
    { name: 'Cold Drinks', price: 79, image: 'images/menu-5.jpg' }
  ],
  'Vanilla Ice Cream': [
    { name: 'Chocolate Dessert', price: 159, image: 'images/menu-8.jpg' },
    { name: 'Tasty Sweets', price: 129, image: 'images/menu-6.jpg' },
    { name: 'Fluffy Pancakes', price: 149, image: 'images/menu-3.jpg' }
  ],
  'Cold Drinks': [
    { name: 'Cheese Burger', price: 199, image: 'images/menu-2.jpg' },
    { name: 'Delicious Pizza', price: 299, image: 'images/menu-1.jpg' },
    { name: 'Healthy Breakfast', price: 179, image: 'images/menu-7.jpg' }
  ],
  'Tasty Sweets': [
    { name: 'Vanilla Ice Cream', price: 99, image: 'images/menu-4.jpg' },
    { name: 'Chocolate Dessert', price: 159, image: 'images/menu-8.jpg' },
    { name: 'Cold Drinks', price: 79, image: 'images/menu-5.jpg' }
  ],
  'Healthy Breakfast': [
    { name: 'Cold Drinks', price: 79, image: 'images/menu-5.jpg' },
    { name: 'Fluffy Pancakes', price: 149, image: 'images/menu-3.jpg' },
    { name: 'Vanilla Ice Cream', price: 99, image: 'images/menu-4.jpg' }
  ],
  'Chocolate Dessert': [
    { name: 'Vanilla Ice Cream', price: 99, image: 'images/menu-4.jpg' },
    { name: 'Tasty Sweets', price: 129, image: 'images/menu-6.jpg' },
    { name: 'Cold Drinks', price: 79, image: 'images/menu-5.jpg' }
  ]
};

// Get cart elements
const cartItemsList = document.querySelector('#cart-items-list');
const emptyCartMessage = document.querySelector('.empty-cart-message');
const addedToCartSection = document.querySelector('.added-to-cart');
const itemCountElement = document.querySelector('#item-count');
const cartBadge = document.querySelector('#cart-badge');
const cartIcon = document.querySelector('#cart-icon');
const miniCartPopup = document.querySelector('#mini-cart-popup');
const miniCartItems = document.querySelector('#mini-cart-items');
const miniCartCount = document.querySelector('#mini-cart-count');
const miniCartTotal = document.querySelector('#mini-cart-total');

// Toggle mini cart popup
if (cartIcon && miniCartPopup) {
  cartIcon.addEventListener('click', (e) => {
    e.preventDefault();
    miniCartPopup.classList.toggle('show');
  });

  // Close popup when clicking outside
  document.addEventListener('click', (e) => {
    if (!cartIcon.contains(e.target) && !miniCartPopup.contains(e.target)) {
      miniCartPopup.classList.remove('show');
    }
  });

  // Prevent popup from closing when clicking inside it
  miniCartPopup.addEventListener('click', (e) => {
    e.stopPropagation();
  });
}
const subtotalElement = document.querySelector('#subtotal-amount');
const deliveryFeeElement = document.querySelector('#delivery-fee');
const platformFeeElement = document.querySelector('#platform-fee');
const taxesElement = document.querySelector('#taxes-amount');
const discountElement = document.querySelector('#discount-amount');
const discountSection = document.querySelector('#discount-section');
const savingsElement = document.querySelector('#savings-amount');
const savingsSection = document.querySelector('#savings-section');
const totalElement = document.querySelector('#total-amount');
const checkoutBtn = document.querySelector('#checkout-btn');
const closeCartBtn = document.querySelector('#close-cart-section');
const promoInput = document.querySelector('#promo-code');
const applyPromoBtn = document.querySelector('#apply-promo');
const promoMessage = document.querySelector('#promo-message');

// Close cart section
if (closeCartBtn) {
  closeCartBtn.onclick = () => {
    addedToCartSection.classList.remove('show');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
}

// Apply promo code
if (applyPromoBtn) {
  applyPromoBtn.onclick = () => {
    const code = promoInput.value.trim().toUpperCase();
    
    if (!code) {
      showPromoMessage('Please enter a promo code', 'error');
      return;
    }
    
    if (cart.length === 0) {
      showPromoMessage('Add items to cart first', 'error');
      return;
    }
    
    if (promoApplied) {
      showPromoMessage('Promo code already applied', 'error');
      return;
    }
    
    if (promoCodes[code]) {
      promoApplied = true;
      discountAmount = promoCodes[code];
      showPromoMessage(`Promo code "${code}" applied successfully!`, 'success');
      promoInput.disabled = true;
      applyPromoBtn.disabled = true;
      applyPromoBtn.textContent = 'Applied';
      updateCartDisplay();
    } else {
      showPromoMessage('Invalid promo code', 'error');
    }
  };
}

// Show promo message
function showPromoMessage(message, type) {
  promoMessage.textContent = message;
  promoMessage.className = `promo-message ${type}`;
  
  if (type === 'error') {
    setTimeout(() => {
      promoMessage.style.display = 'none';
    }, 3000);
  }
}

// Update cart display
function updateCartDisplay() {
  // Clear existing cart items (except empty message)
  const existingItems = cartItemsList.querySelectorAll('.cart-item-card');
  existingItems.forEach(item => item.remove());
  
  // Update item count and cart badge
  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  itemCountElement.textContent = `(${totalItems} item${totalItems > 1 ? 's' : ''})`;
  
  // Update cart badge
  if (cartBadge) {
    cartBadge.textContent = totalItems;
    cartBadge.classList.remove('hidden');
    if (totalItems > 0) {
      cartBadge.classList.add('pulse');
      setTimeout(() => cartBadge.classList.remove('pulse'), 500);
    }
  }
  
  // Update mini cart popup
  updateMiniCart();
  
  if (cart.length === 0) {
    emptyCartMessage.style.display = 'block';
    addedToCartSection.classList.remove('show');
    checkoutBtn.disabled = true;
    resetPromoCode();
    return;
  }
  
  // Show the added to cart section
  addedToCartSection.classList.add('show');
  emptyCartMessage.style.display = 'none';
  checkoutBtn.disabled = false;
  
  // Add cart items to display
  cart.forEach((item, index) => {
    const itemSubtotal = item.price * item.quantity;
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item-card';
    cartItem.innerHTML = `
      <img src="${item.image}" alt="${item.name}">
      <div class="cart-item-details">
        <h4>${item.name}</h4>
        <div class="cart-item-price-row">
          <span class="cart-item-price">₹${item.price}</span>
          <span class="cart-item-subtotal">Subtotal: ₹${itemSubtotal}</span>
        </div>
        <div class="quantity-controls">
          <button onclick="decreaseQuantity(${index})"><i class="fas fa-minus"></i></button>
          <span>${item.quantity}</span>
          <button onclick="increaseQuantity(${index})"><i class="fas fa-plus"></i></button>
        </div>
      </div>
      <i class="fas fa-times remove-cart-item" onclick="removeFromCart(${index})"></i>
    `;
    cartItemsList.appendChild(cartItem);
  });
  
  updatePriceBreakdown();
}

// Update mini cart popup
function updateMiniCart() {
  if (!miniCartItems || !miniCartCount || !miniCartTotal) return;

  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
  miniCartCount.textContent = `${totalItems} item${totalItems !== 1 ? 's' : ''}`;

  if (cart.length === 0) {
    miniCartItems.innerHTML = `
      <div class="mini-cart-empty">
        <i class="fas fa-shopping-bag"></i>
        <p>Your cart is empty</p>
      </div>
    `;
    miniCartTotal.textContent = '₹0';
  } else {
    miniCartItems.innerHTML = '';
    cart.forEach(item => {
      const itemTotal = item.price * item.quantity;
      const miniItem = document.createElement('div');
      miniItem.className = 'mini-cart-item';
      miniItem.innerHTML = `
        <img src="${item.image}" alt="${item.name}">
        <div class="mini-cart-item-details">
          <h4>${item.name}</h4>
          <div class="mini-cart-item-qty">Qty: ${item.quantity}</div>
          <div class="mini-cart-item-price">₹${itemTotal}</div>
        </div>
      `;
      miniCartItems.appendChild(miniItem);
    });

    // Calculate total
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const taxes = Math.round(subtotal * taxRate);
    let finalDiscount = 0;
    if (promoApplied && discountAmount > 0) {
      if (discountAmount <= 100) {
        finalDiscount = Math.round((subtotal * discountAmount) / 100);
      } else {
        finalDiscount = discountAmount;
      }
    }
    const grandTotal = subtotal + deliveryFee + platformFee + taxes - finalDiscount;
    miniCartTotal.textContent = `₹${grandTotal}`;
  }
}

// Update price breakdown
function updatePriceBreakdown() {
  // Calculate subtotal
  const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  
  // Calculate taxes
  const taxes = Math.round(subtotal * taxRate);
  
  // Calculate discount
  let finalDiscount = 0;
  if (promoApplied && discountAmount > 0) {
    if (discountAmount <= 100) {
      // Percentage discount
      finalDiscount = Math.round((subtotal * discountAmount) / 100);
    } else {
      // Fixed amount discount
      finalDiscount = discountAmount;
    }
  }
  
  // Calculate final total
  const grandTotal = cart.length > 0 ? subtotal + deliveryFee + platformFee + taxes - finalDiscount : 0;
  
  // Update UI
  subtotalElement.textContent = `₹${subtotal}`;
  deliveryFeeElement.textContent = cart.length > 0 ? `₹${deliveryFee}` : `₹0`;
  platformFeeElement.textContent = cart.length > 0 ? `₹${platformFee}` : `₹0`;
  taxesElement.textContent = `₹${taxes}`;
  totalElement.textContent = `₹${grandTotal}`;
  
  // Show/hide discount section
  if (finalDiscount > 0) {
    discountSection.style.display = 'flex';
    discountElement.textContent = `-₹${finalDiscount}`;
    savingsSection.style.display = 'flex';
    savingsElement.textContent = `₹${finalDiscount}`;
  } else {
    discountSection.style.display = 'none';
    savingsSection.style.display = 'none';
  }
  
  // Update recommendations
  updateRecommendations();
}

// Update recommendations based on cart items
function updateRecommendations() {
  const recommendedAddons = document.querySelector('#recommended-addons');
  const addonsList = document.querySelector('#addons-list');
  
  if (!recommendedAddons || !addonsList) return;
  
  // Clear existing recommendations
  addonsList.innerHTML = '';
  
  if (cart.length === 0) {
    recommendedAddons.style.display = 'none';
    return;
  }
  
  // Get unique recommendations based on cart items
  const allRecommendations = [];
  const cartItemNames = cart.map(item => item.name);
  
  cart.forEach(item => {
    if (recommendations[item.name]) {
      recommendations[item.name].forEach(rec => {
        // Don't recommend items already in cart
        if (!cartItemNames.includes(rec.name) && 
            !allRecommendations.find(r => r.name === rec.name)) {
          allRecommendations.push(rec);
        }
      });
    }
  });
  
  // Show recommendations if we have any
  if (allRecommendations.length > 0) {
    recommendedAddons.style.display = 'block';
    
    // Show maximum of 4 recommendations
    allRecommendations.slice(0, 4).forEach(rec => {
      const addonItem = document.createElement('div');
      addonItem.className = 'addon-item';
      addonItem.innerHTML = `
        <img src="${rec.image}" alt="${rec.name}">
        <h4>${rec.name}</h4>
        <span>₹${rec.price}</span>
        <button onclick="addRecommendedItem('${rec.name}', ${rec.price}, '${rec.image}')">
          <i class="fas fa-plus"></i> Add
        </button>
      `;
      addonsList.appendChild(addonItem);
    });
  } else {
    recommendedAddons.style.display = 'none';
  }
}

// Add recommended item to cart
function addRecommendedItem(name, price, image) {
  // Check if item already exists in cart
  const existingItem = cart.find(item => item.name === name);
  
  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      name: name,
      price: price,
      image: image,
      quantity: 1
    });
  }
  
  updateCartDisplay();
  
  // Show success message
  const addedMessage = document.createElement('div');
  addedMessage.className = 'recommendation-added-toast';
  addedMessage.innerHTML = `<i class="fas fa-check"></i> ${name} added to cart!`;
  document.body.appendChild(addedMessage);
  
  setTimeout(() => {
    addedMessage.classList.add('show');
  }, 10);
  
  setTimeout(() => {
    addedMessage.classList.remove('show');
    setTimeout(() => {
      addedMessage.remove();
    }, 300);
  }, 2000);
}

// Make function globally accessible
window.addRecommendedItem = addRecommendedItem;

// Reset promo code
function resetPromoCode() {
  promoApplied = false;
  discountAmount = 0;
  if (promoInput) {
    promoInput.value = '';
    promoInput.disabled = false;
  }
  if (applyPromoBtn) {
    applyPromoBtn.disabled = false;
    applyPromoBtn.textContent = 'Apply';
  }
  if (promoMessage) {
    promoMessage.style.display = 'none';
  }
}

// Add to cart functionality
const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');

addToCartButtons.forEach(button => {
  button.addEventListener('click', (e) => {
    e.preventDefault();
    
    // Get product details from parent card
    const card = button.closest('.card');
    const productName = card.getAttribute('data-name');
    const productPrice = parseInt(card.getAttribute('data-price'));
    const productImage = card.getAttribute('data-image');
    
    // Check if item already exists in cart
    const existingItem = cart.find(item => item.name === productName);
    
    if (existingItem) {
      existingItem.quantity++;
    } else {
      cart.push({
        name: productName,
        price: productPrice,
        image: productImage,
        quantity: 1
      });
    }
    
    updateCartDisplay();
    
    // Show success feedback
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-check"></i> Added';
    button.style.background = '#2ecc71';
    
    setTimeout(() => {
      button.innerHTML = originalText;
      button.style.background = '';
    }, 1000);
    
    // Smooth scroll to added to cart section
    setTimeout(() => {
      document.querySelector('#added-to-cart').scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      });
    }, 300);
  });
});

// Add to cart functionality for Menu items
const menuAddToCartButtons = document.querySelectorAll('.menu-add-to-cart-btn');

menuAddToCartButtons.forEach(button => {
  button.addEventListener('click', (e) => {
    e.preventDefault();
    
    // Get product details from parent menu-item
    const menuItem = button.closest('.menu-item');
    const productName = menuItem.getAttribute('data-name');
    const productPrice = parseInt(menuItem.getAttribute('data-price'));
    const productImage = menuItem.getAttribute('data-image');
    
    // Check if item already exists in cart
    const existingItem = cart.find(item => item.name === productName);
    
    if (existingItem) {
      existingItem.quantity++;
    } else {
      cart.push({
        name: productName,
        price: productPrice,
        image: productImage,
        quantity: 1
      });
    }
    
    updateCartDisplay();
    
    // Show success feedback
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-check"></i> Added';
    button.style.background = '#2ecc71';
    
    setTimeout(() => {
      button.innerHTML = originalText;
      button.style.background = '';
    }, 1000);
    
    // Smooth scroll to added to cart section
    setTimeout(() => {
      document.querySelector('#added-to-cart').scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
      });
    }, 300);
  });
});

// Increase quantity
function increaseQuantity(index) {
  cart[index].quantity++;
  updateCartDisplay();
}

// Decrease quantity
function decreaseQuantity(index) {
  if (cart[index].quantity > 1) {
    cart[index].quantity--;
  } else {
    cart.splice(index, 1);
  }
  updateCartDisplay();
}

// Remove item from cart
function removeFromCart(index) {
  cart.splice(index, 1);
  updateCartDisplay();
}

// Checkout button
if (checkoutBtn) {
  checkoutBtn.onclick = () => {
    if (cart.length === 0) return;
    
    const total = totalElement.textContent;
    const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
    
    alert(`Proceeding to checkout!\n\nTotal Items: ${itemCount}\nTotal Amount: ${total}\n\nYou will be redirected to the payment page.`);
    
    // In a real application, this would redirect to checkout page
    // window.location.href = '/checkout';
  };
}

// Make functions globally accessible
window.increaseQuantity = increaseQuantity;
window.decreaseQuantity = decreaseQuantity;
window.removeFromCart = removeFromCart;

// Window Scroll Events
window.onscroll = () => {
  // Close menu on scroll
  menu.classList.remove('fa-times');
  navbar.classList.remove('active');

  // Sticky Header Effect
  if (window.scrollY > 60) {
    header.classList.add('sticky');
  } else {
    header.classList.remove('sticky');
  }

  // Active Link Highlighter (ScrollSpy)
  sections.forEach(sec => {
    let top = window.scrollY;
    let height = sec.offsetHeight;
    let offset = sec.offsetTop - 150;
    let id = sec.getAttribute('id');

    if (top >= offset && top < offset + height) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        document.querySelector('header .navbar a[href*=' + id + ']')?.classList.add('active');
      });
    }
  });
};

// Form Submission Handler
const orderForm = document.querySelector('#order-form');
if (orderForm) {
  orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Simple validation visual feedback could go here
    const btn = orderForm.querySelector('.btn');
    const originalText = btn.innerText;
    
    btn.innerText = 'Order Placed! 🎉';
    btn.style.background = '#2ecc71';
    
    setTimeout(() => {
      alert("Thanks for your order! We'll contact you shortly.");
      orderForm.reset();
      btn.innerText = originalText;
      btn.style.background = ''; // Revert to CSS
    }, 500);
  });
}

// Initialize - Scroll to top on load for fresh start
window.onload = () => {
  window.scrollTo(0,0);
}

// Swiper Slider Logic
var swiper = new Swiper(".home-slider", {
  spaceBetween: 30,
  centeredSlides: true,
  autoplay: {
    delay: 5000,
    disableOnInteraction: false,
    pauseOnMouseEnter: true,
  },
  pagination: {
    el: ".swiper-pagination",
    clickable: true,
    dynamicBullets: true,
  },
  loop: true,
  speed: 800,
  effect: 'slide',
  grabCursor: true,
});
