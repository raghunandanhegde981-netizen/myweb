// ==================== CART MANAGEMENT ====================

let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Add item to cart
function addToCart(itemName, itemPrice) {
    const existingItem = cart.find(item => item.name === itemName);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: itemName,
            price: itemPrice,
            quantity: 1,
            id: Math.random()
        });
    }

    saveCart();
    updateCartUI();
    showNotification(`${itemName} added to cart!`);
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Update cart UI
function updateCartUI() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
    }

    // Update cart page if on cart page
    const cartItemsDiv = document.getElementById('cart-items');
    if (cartItemsDiv) {
        displayCartItems();
    }

    // Update checkout page
    const checkoutItemsDiv = document.getElementById('checkout-items');
    if (checkoutItemsDiv) {
        displayCheckoutItems();
    }

    updateTotals();
}

// Remove item from cart
function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    saveCart();
    updateCartUI();
    showNotification('Item removed from cart');
}

// Update quantity
function updateQuantity(itemId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(itemId);
        return;
    }
    const item = cart.find(item => item.id === itemId);
    if (item) {
        item.quantity = newQuantity;
        saveCart();
        updateCartUI();
    }
}

// Display cart items on cart page
function displayCartItems() {
    const cartItemsDiv = document.getElementById('cart-items');

    if (cart.length === 0) {
        cartItemsDiv.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Your cart is empty</p>
                <a href="menu.html" class="btn btn-primary">Continue Shopping</a>
            </div>
        `;
        return;
    }

    let html = '';
    cart.forEach(item => {
        html += `
            <div class="cart-item">
                <div class="cart-item-image">
                    <i class="fas fa-utensils"></i>
                </div>
                <div class="cart-item-details">
                    <h3>${item.name}</h3>
                    <p>₹${item.price} each</p>
                </div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, ${item.quantity - 1})">−</button>
                    <span class="quantity-value">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
                <div class="cart-item-price">
                    ₹${(item.price * item.quantity).toFixed(2)}
                </div>
                <button class="remove-item" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        `;
    });

    cartItemsDiv.innerHTML = html;
}

// Display items on checkout page
function displayCheckoutItems() {
    const checkoutItemsDiv = document.getElementById('checkout-items');

    if (cart.length === 0) {
        checkoutItemsDiv.innerHTML = `
            <div class="empty-items">
                <p>No items in cart</p>
                <a href="menu.html" class="btn btn-primary">Add Items</a>
            </div>
        `;
        return;
    }

    let html = '';
    cart.forEach(item => {
        html += `
            <div class="checkout-item">
                <div>
                    <strong>${item.name}</strong>
                    <p>Qty: ${item.quantity}</p>
                </div>
                <div>₹${(item.price * item.quantity).toFixed(2)}</div>
            </div>
        `;
    });

    checkoutItemsDiv.innerHTML = html;
}

// Update totals
function updateTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const delivery = 50;
    const tax = (subtotal * 0.05);
    const total = subtotal + delivery + tax;

    // Update cart page totals
    const subtotalEl = document.getElementById('subtotal');
    const deliveryEl = document.getElementById('delivery-charges');
    const taxEl = document.getElementById('tax');
    const totalEl = document.getElementById('total-price');

    if (subtotalEl) {
        subtotalEl.textContent = `₹${subtotal.toFixed(2)}`;
        deliveryEl.textContent = `₹${delivery}`;
        taxEl.textContent = `₹${tax.toFixed(2)}`;
        totalEl.textContent = `₹${total.toFixed(2)}`;
    }

    // Update checkout page totals
    const checkoutSubtotalEl = document.getElementById('checkout-subtotal');
    const checkoutDeliveryEl = document.getElementById('checkout-delivery');
    const checkoutTaxEl = document.getElementById('checkout-tax');
    const checkoutTotalEl = document.getElementById('checkout-total');

    if (checkoutSubtotalEl) {
        checkoutSubtotalEl.textContent = `₹${subtotal.toFixed(2)}`;
        checkoutDeliveryEl.textContent = `₹${delivery}`;
        checkoutTaxEl.textContent = `₹${tax.toFixed(2)}`;
        checkoutTotalEl.textContent = `₹${total.toFixed(2)}`;
    }
}

// ==================== CHECKOUT PAGE ====================

function proceedToCheckout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }
    window.location.href = 'checkout.html';
}

function submitOrder(event) {
    event.preventDefault();

    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }

    // Get form data
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const email = document.getElementById('email').value;
    const address = document.getElementById('address').value;
    const city = document.getElementById('city').value;
    const zip = document.getElementById('zip').value;
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;

    // Validate form
    if (!name || !phone || !address || !city || !zip) {
        showNotification('Please fill all required fields', 'error');
        return;
    }

    // Validate phone
    if (!/^\d{10}$/.test(phone.replace(/\D/g, ''))) {
        showNotification('Please enter a valid 10-digit phone number', 'error');
        return;
    }

    // If credit card is selected, validate card details
    if (paymentMethod === 'card') {
        const cardNumber = document.getElementById('card-number').value;
        const expiry = document.getElementById('expiry').value;
        const cvv = document.getElementById('cvv').value;

        if (!cardNumber || !expiry || !cvv) {
            showNotification('Please fill all card details', 'error');
            return;
        }
    }

    // Calculate total
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const delivery = 50;
    const tax = (subtotal * 0.05);
    const total = subtotal + delivery + tax;

    // Generate order ID
    const orderId = 'ORD' + Date.now();

    // Show success modal
    const modal = document.getElementById('success-modal');
    document.getElementById('order-id').textContent = orderId;
    document.getElementById('success-total').textContent = `₹${total.toFixed(2)}`;
    document.getElementById('order-details').style.display = 'block';
    modal.classList.remove('hidden');

    // Clear cart
    cart = [];
    saveCart();
    updateCartUI();
}

function redirectHome() {
    window.location.href = '../index.html';
}

function applyPromo() {
    const promoCode = document.getElementById('promo-input').value.toUpperCase();

    // Simple promo code validation
    const promoCodes = {
        'SAVE10': 0.10,
        'SAVE20': 0.20,
        'WELCOME': 0.05
    };

    if (promoCodes[promoCode]) {
        showNotification(`Promo code applied! ${promoCodes[promoCode] * 100}% discount`, 'success');
        // Apply discount logic here
        document.getElementById('promo-input').value = '';
    } else if (promoCode) {
        showNotification('Invalid promo code', 'error');
    } else {
        showNotification('Please enter a promo code', 'error');
    }
}

// ==================== CONTACT PAGE ====================

function submitContactForm(event) {
    event.preventDefault();

    const name = document.getElementById('contact-name').value;
    const email = document.getElementById('contact-email').value;
    const phone = document.getElementById('contact-phone').value;
    const subject = document.getElementById('contact-subject').value;
    const message = document.getElementById('contact-message').value;

    if (!name || !email || !subject || !message) {
        showNotification('Please fill all required fields', 'error');
        return;
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }

    // Show success modal
    const modal = document.getElementById('contact-success-modal');
    modal.classList.remove('hidden');

    // Reset form
    document.getElementById('contact-form').reset();
}

function closeContactModal() {
    const modal = document.getElementById('contact-success-modal');
    modal.classList.add('hidden');
}

// ==================== MENU PAGE ====================

function showCategory(categoryId) {
    // Hide all categories
    document.querySelectorAll('.category-content').forEach(content => {
        content.classList.remove('active');
    });

    // Remove active class from all buttons
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected category
    document.getElementById(categoryId).classList.add('active');

    // Add active class to clicked button
    event.target.classList.add('active');
}

// ==================== NOTIFICATIONS ====================

function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background-color: ${type === 'error' ? '#ff4444' : '#4CAF50'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        z-index: 2000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    `;

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// ==================== HAMBURGER MENU ====================

document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });

        // Close menu when a link is clicked
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
            });
        });
    }

    // Initialize cart UI
    updateCartUI();
});

// ==================== SMOOTH SCROLL ====================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// ==================== FORM ANIMATIONS ====================

document.addEventListener('DOMContentLoaded', function() {
    const formInputs = document.querySelectorAll('input, textarea, select');
    
    formInputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.style.borderColor = '#FF6B35';
        });

        input.addEventListener('blur', function() {
            this.style.borderColor = '#ddd';
        });
    });
});

// ==================== ADD FADE OUT ANIMATION ====================

const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100px);
        }
    }
`;
document.head.appendChild(style);

// ==================== BUTTON RIPPLE EFFECT ====================

document.addEventListener('DOMContentLoaded', function() {
    const buttons = document.querySelectorAll('.btn');

    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            ripple.style.cssText = `
                position: absolute;
                width: 10px;
                height: 10px;
                background: rgba(255, 255, 255, 0.5);
                border-radius: 50%;
                left: ${x}px;
                top: ${y}px;
                animation: ripple-animation 0.6s ease-out;
                pointer-events: none;
            `;

            this.appendChild(ripple);

            setTimeout(() => ripple.remove(), 600);
        });
    });
});

// Add ripple animation to style
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
    @keyframes ripple-animation {
        from {
            width: 10px;
            height: 10px;
            opacity: 1;
        }
        to {
            width: 500px;
            height: 500px;
            opacity: 0;
        }
    }
`;
document.head.appendChild(rippleStyle);

// ==================== LAZY LOADING IMAGES ====================

if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.add('loaded');
                observer.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => imageObserver.observe(img));
}

// ==================== SCROLL ANIMATIONS ====================

document.addEventListener('DOMContentLoaded', function() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'slideUp 0.6s ease forwards';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.food-card, .feature-card, .mission-card').forEach(el => {
        observer.observe(el);
    });
});

// ==================== PRICE FORMATTING ====================

function formatPrice(price) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(price);
}

// ==================== LOCAL STORAGE UTILITIES ====================

const StorageManager = {
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.error('Storage error:', e);
        }
    },

    get: (key) => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (e) {
            console.error('Storage error:', e);
            return null;
        }
    },

    remove: (key) => {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            console.error('Storage error:', e);
        }
    },

    clear: () => {
        try {
            localStorage.clear();
        } catch (e) {
            console.error('Storage error:', e);
        }
    }
};

// ==================== SEARCH FUNCTIONALITY ====================

function searchMenu(query) {
    const menuItems = document.querySelectorAll('.food-card');
    const lowerQuery = query.toLowerCase();

    menuItems.forEach(item => {
        const title = item.querySelector('h3').textContent.toLowerCase();
        const description = item.querySelector('.description')?.textContent.toLowerCase() || '';

        if (title.includes(lowerQuery) || description.includes(lowerQuery)) {
            item.style.display = 'block';
            item.style.animation = 'slideUp 0.3s ease';
        } else {
            item.style.display = 'none';
        }
    });
}

// ==================== PRINT ORDER ====================

function printOrder() {
    const printWindow = window.open('', '', 'height=400,width=600');
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const delivery = 50;
    const tax = (subtotal * 0.05);
    const total = subtotal + delivery + tax;

    let html = '<h1>Order Receipt</h1><table border="1" style="width:100%; border-collapse: collapse;"><tr><th>Item</th><th>Quantity</th><th>Price</th><th>Total</th></tr>';

    cart.forEach(item => {
        html += `<tr><td>${item.name}</td><td>${item.quantity}</td><td>₹${item.price}</td><td>₹${(item.price * item.quantity).toFixed(2)}</td></tr>`;
    });

    html += `</table>
    <p><strong>Subtotal:</strong> ₹${subtotal.toFixed(2)}</p>
    <p><strong>Delivery:</strong> ₹${delivery}</p>
    <p><strong>Tax (5%):</strong> ₹${tax.toFixed(2)}</p>
    <p><strong>Total:</strong> ₹${total.toFixed(2)}</p>`;

    printWindow.document.write(html);
    printWindow.print();
}

// ==================== THEME TOGGLE (OPTIONAL) ====================

function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// Load theme preference
if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-theme');
}

console.log('Royal Restaurant - Food Ordering Website Loaded Successfully!');
