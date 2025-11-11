// Cart System
class ShoppingCart {
    constructor() {
        this.cart = [];
        this.cartCount = 0;
        this.cartTotal = 0;
        this.init();
    }

    init() {
        this.createModals();
        this.attachEventListeners();
        this.loadCart();
    }

    createModals() {
        // Create Quantity Modal
        const quantityModal = document.createElement('div');
        quantityModal.id = 'quantityModal';
        quantityModal.className = 'modal-overlay';
        quantityModal.innerHTML = `
            <div class="modal-content quantity-modal">
                <div class="modal-header">
                    <h3>Select Quantity</h3>
                    <button class="modal-close" onclick="cart.closeQuantityModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="product-preview">
                        <img id="modalProductImage" src="" alt="">
                        <div class="product-details">
                            <h4 id="modalProductName"></h4>
                            <p class="modal-price" id="modalProductPrice"></p>
                        </div>
                    </div>
                    <div class="quantity-selector">
                        <button class="qty-btn" onclick="cart.decreaseQuantity()">-</button>
                        <input type="number" id="quantityInput" value="1" min="1" max="99">
                        <button class="qty-btn" onclick="cart.increaseQuantity()">+</button>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn-cancel" onclick="cart.closeQuantityModal()">Cancel</button>
                    <button class="btn-confirm" onclick="cart.addToCart()">Add to Cart</button>
                </div>
            </div>
        `;
        document.body.appendChild(quantityModal);

        // Create Cart Modal
        const cartModal = document.createElement('div');
        cartModal.id = 'cartModal';
        cartModal.className = 'modal-overlay';
        cartModal.innerHTML = `
            <div class="modal-content cart-modal">
                <div class="modal-header">
                    <h3>Shopping Cart</h3>
                    <button class="modal-close" onclick="cart.closeCartModal()">&times;</button>
                </div>
                <div class="modal-body" id="cartItems">
                    <p class="empty-cart">Your cart is empty</p>
                </div>
                <div class="modal-footer">
                    <div class="cart-summary">
                        <div class="cart-total">
                            <span>Total:</span>
                            <span id="cartTotalAmount">₱0</span>
                        </div>
                    </div>
                    <div class="cart-actions">
                        <button class="btn-clear" onclick="cart.clearCart()">Clear Cart</button>
                        <button class="btn-checkout" onclick="cart.checkout()">Checkout</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(cartModal);

        // Add styles
        this.addStyles();
    }

    addStyles() {
        const styles = document.createElement('style');
        styles.textContent = `
            .modal-overlay {
                display: none;
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.7);
                backdrop-filter: blur(5px);
                z-index: 9999;
                justify-content: center;
                align-items: center;
                animation: fadeIn 0.3s ease;
            }

            .modal-overlay.active {
                display: flex;
            }

            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }

            .modal-content {
                background: #1a1a1a;
                border-radius: 16px;
                box-shadow: 0 20px 60px rgba(39, 177, 255, 0.3);
                max-width: 500px;
                width: 90%;
                max-height: 90vh;
                overflow: hidden;
                display: flex;
                flex-direction: column;
                animation: slideUp 0.3s ease;
                border: 1px solid rgba(39, 177, 255, 0.2);
            }

            @keyframes slideUp {
                from { transform: translateY(50px); opacity: 0; }
                to { transform: translateY(0); opacity: 1; }
            }

            .modal-header {
                padding: 24px;
                border-bottom: 1px solid rgba(39, 177, 255, 0.2);
                display: flex;
                justify-content: space-between;
                align-items: center;
            }

            .modal-header h3 {
                margin: 0;
                color: #fff;
                font-size: 24px;
                font-weight: 700;
            }

            .modal-close {
                background: none;
                border: none;
                color: #fff;
                font-size: 32px;
                cursor: pointer;
                padding: 0;
                width: 32px;
                height: 32px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                transition: all 0.3s ease;
            }

            .modal-close:hover {
                background: rgba(255, 77, 77, 0.2);
                color: #ff4d4d;
                transform: rotate(90deg);
            }

            .modal-body {
                padding: 24px;
                overflow-y: auto;
                flex: 1;
            }

            .product-preview {
                display: flex;
                gap: 16px;
                align-items: center;
                margin-bottom: 24px;
                padding: 16px;
                background: rgba(39, 177, 255, 0.05);
                border-radius: 12px;
                border: 1px solid rgba(39, 177, 255, 0.1);
            }

            .product-preview img {
                width: 80px;
                height: 80px;
                object-fit: contain;
            }

            .product-details h4 {
                margin: 0 0 8px 0;
                color: #fff;
                font-size: 18px;
            }

            .modal-price {
                color: #27b1ff;
                font-size: 20px;
                font-weight: 700;
                margin: 0;
            }

            .quantity-selector {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 16px;
                margin: 24px 0;
            }

            .qty-btn {
                width: 48px;
                height: 48px;
                border: 2px solid #27b1ff;
                background: rgba(39, 177, 255, 0.1);
                color: #27b1ff;
                font-size: 24px;
                border-radius: 12px;
                cursor: pointer;
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .qty-btn:hover {
                background: rgba(39, 177, 255, 0.2);
                transform: scale(1.1);
            }

            #quantityInput {
                width: 80px;
                height: 48px;
                text-align: center;
                font-size: 24px;
                font-weight: 700;
                border: 2px solid #27b1ff;
                background: rgba(39, 177, 255, 0.05);
                color: #fff;
                border-radius: 12px;
                outline: none;
            }

            .modal-footer {
                padding: 24px;
                border-top: 1px solid rgba(39, 177, 255, 0.2);
                display: flex;
                gap: 12px;
            }

            .quantity-modal .modal-footer {
                flex-direction: row;
            }

            .btn-cancel, .btn-confirm, .btn-clear, .btn-checkout {
                flex: 1;
                padding: 14px 24px;
                border: none;
                border-radius: 12px;
                font-size: 16px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
                text-transform: uppercase;
            }

            .btn-cancel, .btn-clear {
                background: rgba(255, 77, 77, 0.1);
                color: #ff4d4d;
                border: 2px solid #ff4d4d;
            }

            .btn-cancel:hover, .btn-clear:hover {
                background: rgba(255, 77, 77, 0.2);
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(255, 77, 77, 0.3);
            }

            .btn-confirm, .btn-checkout {
                background: linear-gradient(135deg, #27b1ff 0%, #1a9de6 100%);
                color: #fff;
                border: 2px solid transparent;
            }

            .btn-confirm:hover, .btn-checkout:hover {
                transform: translateY(-2px);
                box-shadow: 0 8px 16px rgba(39, 177, 255, 0.4);
            }

            .cart-icon-wrapper {
                position: relative;
                cursor: pointer;
                transition: all 0.3s ease;
            }

            .cart-icon-wrapper:hover {
                transform: translateY(-2px);
            }

            .cart-icon {
                width: 32px;
                height: 32px;
                filter: drop-shadow(0 2px 4px rgba(39, 177, 255, 0.3));
            }

            .cart-badge {
                position: absolute;
                top: -8px;
                right: -8px;
                background: #ff4d4d;
                color: #fff;
                border-radius: 50%;
                width: 20px;
                height: 20px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                font-weight: 700;
                box-shadow: 0 2px 8px rgba(255, 77, 77, 0.5);
                animation: pulse 2s infinite;
            }

            @keyframes pulse {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.1); }
            }

            .empty-cart {
                text-align: center;
                color: #999;
                padding: 40px 0;
                font-size: 16px;
            }

            .cart-item {
                display: flex;
                gap: 16px;
                padding: 16px;
                background: rgba(39, 177, 255, 0.05);
                border-radius: 12px;
                margin-bottom: 12px;
                border: 1px solid rgba(39, 177, 255, 0.1);
                transition: all 0.3s ease;
            }

            .cart-item:hover {
                background: rgba(39, 177, 255, 0.1);
                transform: translateX(4px);
            }

            .cart-item-image {
                width: 60px;
                height: 60px;
                object-fit: contain;
            }

            .cart-item-details {
                flex: 1;
            }

            .cart-item-name {
                color: #fff;
                font-weight: 600;
                margin: 0 0 8px 0;
            }

            .cart-item-price {
                color: #27b1ff;
                font-weight: 700;
                margin: 0;
            }

            .cart-item-quantity {
                display: flex;
                align-items: center;
                gap: 8px;
                margin-top: 8px;
            }

            .cart-item-quantity button {
                width: 28px;
                height: 28px;
                border: 1px solid #27b1ff;
                background: rgba(39, 177, 255, 0.1);
                color: #27b1ff;
                border-radius: 6px;
                cursor: pointer;
                transition: all 0.3s ease;
            }

            .cart-item-quantity button:hover {
                background: rgba(39, 177, 255, 0.2);
            }

            .cart-item-quantity span {
                color: #fff;
                min-width: 30px;
                text-align: center;
            }

            .cart-item-remove {
                background: rgba(255, 77, 77, 0.1);
                border: 1px solid #ff4d4d;
                color: #ff4d4d;
                padding: 8px 16px;
                border-radius: 8px;
                cursor: pointer;
                font-size: 14px;
                transition: all 0.3s ease;
            }

            .cart-item-remove:hover {
                background: rgba(255, 77, 77, 0.2);
            }

            .cart-summary {
                width: 100%;
                margin-bottom: 16px;
            }

            .cart-total {
                display: flex;
                justify-content: space-between;
                align-items: center;
                font-size: 20px;
                font-weight: 700;
                color: #fff;
                padding: 16px;
                background: rgba(39, 177, 255, 0.1);
                border-radius: 12px;
            }

            #cartTotalAmount {
                color: #27b1ff;
            }

            .cart-modal .modal-footer {
                flex-direction: column;
            }

            .cart-actions {
                display: flex;
                gap: 12px;
            }
        `;
        document.head.appendChild(styles);
    }

    attachEventListeners() {
        // Order buttons
        document.querySelectorAll('.order-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const card = e.target.closest('.product-card');
                const productName = card.querySelector('.product-title').textContent;
                const productPrice = card.querySelector('.product-price').textContent.replace('₱', '');
                const productImage = card.querySelector('.product-image img').src;
                
                this.openQuantityModal(productName, productPrice, productImage);
            });
        });

        // Cart icon click
        const cartIcon = document.querySelector('.cart-icon-wrapper');
        if (cartIcon) {
            cartIcon.addEventListener('click', () => this.openCartModal());
        }

        // Close modals on overlay click
        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });
    }

    openQuantityModal(productName, productPrice, productImage) {
        this.currentProduct = { productName, productPrice, productImage };
        
        document.getElementById('modalProductName').textContent = productName;
        document.getElementById('modalProductPrice').textContent = '₱' + productPrice;
        document.getElementById('modalProductImage').src = productImage;
        document.getElementById('quantityInput').value = 1;
        
        document.getElementById('quantityModal').classList.add('active');
    }

    closeQuantityModal() {
        document.getElementById('quantityModal').classList.remove('active');
    }

    increaseQuantity() {
        const input = document.getElementById('quantityInput');
        const currentValue = parseInt(input.value) || 1;
        if (currentValue < 99) {
            input.value = currentValue + 1;
        }
    }

    decreaseQuantity() {
        const input = document.getElementById('quantityInput');
        const currentValue = parseInt(input.value) || 1;
        if (currentValue > 1) {
            input.value = currentValue - 1;
        }
    }

    async addToCart() {
        const quantity = parseInt(document.getElementById('quantityInput').value) || 1;
        
        const formData = new FormData();
        formData.append('action', 'add');
        formData.append('product_name', this.currentProduct.productName);
        formData.append('product_price', this.currentProduct.productPrice);
        formData.append('quantity', quantity);
        formData.append('product_image', this.currentProduct.productImage);

        try {
            const response = await fetch('cart_handler.php', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.require_login) {
                // User is not logged in
                this.closeQuantityModal();
                this.showLoginRequired();
            } else if (data.success) {
                this.updateCartUI(data);
                this.closeQuantityModal();
                this.showNotification('Product added to cart!');
            } else {
                this.showNotification(data.message || 'Failed to add product', true);
            }
        } catch (error) {
            console.error('Error adding to cart:', error);
            this.showNotification('Error adding to cart', true);
        }
    }

    async loadCart() {
        const formData = new FormData();
        formData.append('action', 'get');

        try {
            const response = await fetch('cart_handler.php', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                this.updateCartUI(data);
            }
        } catch (error) {
            console.error('Error loading cart:', error);
        }
    }

    updateCartUI(data) {
        this.cart = data.cart;
        this.cartCount = data.cart_count || 0;
        this.cartTotal = data.cart_total || 0;

        // Update cart badge
        const cartBadge = document.querySelector('.cart-badge');
        if (cartBadge) {
            cartBadge.textContent = this.cartCount;
            cartBadge.style.display = this.cartCount > 0 ? 'flex' : 'none';
        }
    }

    openCartModal() {
        this.renderCart();
        document.getElementById('cartModal').classList.add('active');
    }

    closeCartModal() {
        document.getElementById('cartModal').classList.remove('active');
    }

    renderCart() {
        const cartItemsContainer = document.getElementById('cartItems');
        
        if (Object.keys(this.cart).length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
            document.getElementById('cartTotalAmount').textContent = '₱0';
            return;
        }

        let html = '';
        for (const [id, item] of Object.entries(this.cart)) {
            html += `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                    <div class="cart-item-details">
                        <h4 class="cart-item-name">${item.name}</h4>
                        <p class="cart-item-price">₱${item.price} each</p>
                        <div class="cart-item-quantity">
                            <button onclick="cart.updateQuantity('${id}', ${item.quantity - 1})">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="cart.updateQuantity('${id}', ${item.quantity + 1})">+</button>
                        </div>
                    </div>
                    <button class="cart-item-remove" onclick="cart.removeItem('${id}')">Remove</button>
                </div>
            `;
        }

        cartItemsContainer.innerHTML = html;
        document.getElementById('cartTotalAmount').textContent = '₱' + this.cartTotal.toFixed(2);
    }

    async updateQuantity(productId, quantity) {
        const formData = new FormData();
        formData.append('action', 'update');
        formData.append('product_id', productId);
        formData.append('quantity', quantity);

        try {
            const response = await fetch('cart_handler.php', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                this.updateCartUI(data);
                this.renderCart();
            }
        } catch (error) {
            console.error('Error updating cart:', error);
        }
    }

    async removeItem(productId) {
        const formData = new FormData();
        formData.append('action', 'remove');
        formData.append('product_id', productId);

        try {
            const response = await fetch('cart_handler.php', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                this.updateCartUI(data);
                this.renderCart();
                this.showNotification('Item removed from cart');
            }
        } catch (error) {
            console.error('Error removing item:', error);
        }
    }

    async clearCart() {
        if (!confirm('Are you sure you want to clear your cart?')) {
            return;
        }

        const formData = new FormData();
        formData.append('action', 'clear');

        try {
            const response = await fetch('cart_handler.php', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                this.updateCartUI(data);
                this.renderCart();
                this.showNotification('Cart cleared');
            }
        } catch (error) {
            console.error('Error clearing cart:', error);
        }
    }

    async checkout() {
        if (Object.keys(this.cart).length === 0) {
            alert('Your cart is empty!');
            return;
        }
        
        // Show loading
        const checkoutBtn = document.querySelector('.btn-checkout');
        const originalText = checkoutBtn.textContent;
        checkoutBtn.textContent = 'Processing...';
        checkoutBtn.disabled = true;
        
        try {
            const response = await fetch('checkout_handler.php', {
                method: 'POST'
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.showNotification('Order placed successfully!');
                this.updateCartUI({ cart: {}, cart_count: 0, cart_total: 0 });
                this.closeCartModal();
                
                // Show success modal
                setTimeout(() => {
                    this.showOrderSuccess(data.order_number);
                }, 500);
            } else {
                // Check if error is about incomplete profile
                if (data.message && data.message.includes('complete your profile')) {
                    this.showProfileRequiredModal(data.message);
                } else {
                    this.showNotification(data.message || 'Checkout failed', true);
                }
            }
        } catch (error) {
            console.error('Checkout error:', error);
            this.showNotification('Error processing checkout. Please try again.', true);
        } finally {
            checkoutBtn.textContent = originalText;
            checkoutBtn.disabled = false;
        }
    }

    showOrderSuccess(orderNumber) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay active';
        modal.style.zIndex = '10001';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 500px;">
                <div class="modal-header">
                    <h3>Order Successful!</h3>
                </div>
                <div class="modal-body" style="text-align: center; padding: 32px 24px;">
                    <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-bottom: 16px;">
                        <circle cx="12" cy="12" r="10" stroke="#4caf50" stroke-width="2"/>
                        <path d="M8 12L11 15L16 9" stroke="#4caf50" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    <h3 style="color: #4caf50; margin-bottom: 16px;">Thank You!</h3>
                    <p style="color: #fff; font-size: 16px; margin-bottom: 16px;">
                        Your order has been placed successfully!
                    </p>
                    <div style="background: rgba(39, 177, 255, 0.1); padding: 16px; border-radius: 12px; margin-bottom: 24px;">
                        <p style="color: rgba(255, 255, 255, 0.7); font-size: 14px; margin-bottom: 4px;">Order Number</p>
                        <p style="color: #27b1ff; font-size: 20px; font-weight: 700; margin: 0;">${orderNumber}</p>
                    </div>
                    <p style="color: rgba(255, 255, 255, 0.7); font-size: 14px;">
                        You can track your order status in your dashboard.
                    </p>
                </div>
                <div class="modal-footer" style="flex-direction: row; gap: 12px;">
                    <button class="btn-cancel" onclick="this.closest('.modal-overlay').remove()">Close</button>
                    <button class="btn-confirm" onclick="window.location.href='customer_dashboard.php'">View Orders</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    showNotification(message, isError = false) {
        const notification = document.createElement('div');
        const bgColor = isError 
            ? 'linear-gradient(135deg, #ff4d4d 0%, #cc0000 100%)'
            : 'linear-gradient(135deg, #27b1ff 0%, #1a9de6 100%)';
        const shadowColor = isError 
            ? 'rgba(255, 77, 77, 0.4)'
            : 'rgba(39, 177, 255, 0.4)';
            
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${bgColor};
            color: white;
            padding: 16px 24px;
            border-radius: 12px;
            box-shadow: 0 8px 16px ${shadowColor};
            z-index: 10000;
            animation: slideInRight 0.3s ease;
            font-weight: 600;
        `;
        notification.textContent = message;
        
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    showLoginRequired() {
        // Create login required modal
        const loginModal = document.createElement('div');
        loginModal.className = 'modal-overlay active';
        loginModal.style.zIndex = '10001';
        loginModal.innerHTML = `
            <div class="modal-content" style="max-width: 400px;">
                <div class="modal-header">
                    <h3>Login Required</h3>
                </div>
                <div class="modal-body" style="text-align: center; padding: 32px 24px;">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-bottom: 16px;">
                        <circle cx="12" cy="12" r="10" stroke="#27b1ff" stroke-width="2"/>
                        <path d="M12 7V13M12 16V17" stroke="#27b1ff" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                    <p style="color: #fff; font-size: 16px; margin-bottom: 24px;">
                        You need to log in or create an account to add items to your cart.
                    </p>
                </div>
                <div class="modal-footer">
                    <button class="btn-cancel" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
                    <button class="btn-confirm" onclick="window.location.href='login.php'">Login / Register</button>
                </div>
            </div>
        `;
        document.body.appendChild(loginModal);
        
        // Close on overlay click
        loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) {
                loginModal.remove();
            }
        });
    }

    showProfileRequiredModal(message) {
        // Close cart modal first
        this.closeCartModal();
        
        // Create profile required modal
        const profileModal = document.createElement('div');
        profileModal.className = 'modal-overlay active';
        profileModal.style.zIndex = '10001';
        profileModal.innerHTML = `
            <div class="modal-content" style="max-width: 500px;">
                <div class="modal-header">
                    <h3>Complete Your Profile</h3>
                </div>
                <div class="modal-body" style="text-align: center; padding: 32px 24px;">
                    <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="margin-bottom: 16px;">
                        <circle cx="12" cy="8" r="4" stroke="#ffc107" stroke-width="2"/>
                        <path d="M4 20C4 16.6863 6.68629 14 10 14H14C17.3137 14 20 16.6863 20 20" stroke="#ffc107" stroke-width="2" stroke-linecap="round"/>
                        <circle cx="12" cy="12" r="10" stroke="#ffc107" stroke-width="2"/>
                        <path d="M12 7V13M12 16V17" stroke="#ffc107" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                    <h4 style="color: #ffc107; margin-bottom: 12px; font-size: 20px;">Profile Incomplete</h4>
                    <p style="color: rgba(255,255,255,0.8); font-size: 15px; margin-bottom: 24px; line-height: 1.5;">
                        Before you can place an order, please complete your profile with your <strong>First Name</strong>, <strong>Last Name</strong>, and <strong>Delivery Address</strong>.
                    </p>
                    <p style="color: rgba(255,255,255,0.6); font-size: 14px;">
                        This information is required for order delivery.
                    </p>
                </div>
                <div class="modal-footer">
                    <button class="btn-cancel" onclick="this.closest('.modal-overlay').remove()">Later</button>
                    <button class="btn-confirm" onclick="window.location.href='customer_dashboard.php'">Complete Profile Now</button>
                </div>
            </div>
        `;
        document.body.appendChild(profileModal);
        
        // Close on overlay click
        profileModal.addEventListener('click', (e) => {
            if (e.target === profileModal) {
                profileModal.remove();
            }
        });
    }
}

// Initialize cart
let cart;
document.addEventListener('DOMContentLoaded', () => {
    cart = new ShoppingCart();
});
