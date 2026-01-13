// Main JavaScript for ixubuN Studio Website

document.addEventListener('DOMContentLoaded', function() {
    // Mobile menu toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            this.querySelector('i').classList.toggle('fa-bars');
            this.querySelector('i').classList.toggle('fa-times');
        });
    }
    
    // Filter products by category
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            
            const filter = this.getAttribute('data-filter');
            filterProducts(filter);
        });
    });
    
    // Close modal when clicking outside
    const modal = document.getElementById('product-modal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeModal();
            }
        });
        
        // Close modal with escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                closeModal();
            }
        });
    }
    
    // Initialize cart count
    updateCartCount();
    
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            if (href === '#' || href === '#cart') return;
            
            e.preventDefault();
            const targetId = href.substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                // Close mobile menu if open
                if (navLinks.classList.contains('active')) {
                    navLinks.classList.remove('active');
                    mobileMenuBtn.querySelector('i').classList.remove('fa-times');
                    mobileMenuBtn.querySelector('i').classList.add('fa-bars');
                }
                
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Load products on page load
    loadProducts();
    
    // Initialize design tool preview
    initDesignPreview();
});

// Load products from backend
async function loadProducts() {
    const productsContainer = document.getElementById('products-container');
    
    try {
        const response = await fetch('http://localhost:5000/api/products');
        const products = await response.json();
        
        displayProducts(products);
    } catch (error) {
        console.error('Error loading products:', error);
        productsContainer.innerHTML = '<div class="error">Không thể tải sản phẩm. Vui lòng thử lại sau.</div>';
    }
}

// Display products in grid
function displayProducts(products) {
    const productsContainer = document.getElementById('products-container');
    
    if (!products || products.length === 0) {
        productsContainer.innerHTML = '<div class="no-products">Chưa có sản phẩm nào.</div>';
        return;
    }
    
    productsContainer.innerHTML = '';
    
    products.forEach(product => {
        const productCard = createProductCard(product);
        productsContainer.appendChild(productCard);
    });
}

// Create product card element
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.setAttribute('data-type', product.type);
    
    // Determine display name based on type
    let typeName = '';
    switch(product.type) {
        case 't-shirt':
            typeName = 'Áo Phông';
            break;
        case 'sweater':
            typeName = 'Sweater';
            break;
        case 'hoodie':
            typeName = 'Hoodie';
            break;
        default:
            typeName = product.type;
    }
    
    // Format price
    const formattedPrice = new Intl.NumberFormat('vi-VN').format(product.basePrice) + '₫';
    
    // Create color swatches
    let colorSwatches = '';
    if (product.colors && product.colors.length > 0) {
        colorSwatches = '<div class="product-colors">';
        product.colors.slice(0, 5).forEach(color => {
            colorSwatches += `<div class="color-swatch" style="background-color: ${getColorHex(color)}" title="${color}"></div>`;
        });
        if (product.colors.length > 5) {
            colorSwatches += `<div class="color-swatch" style="background-color: #999; color: white; font-size: 10px; display: flex; align-items: center; justify-content: center;">+${product.colors.length - 5}</div>`;
        }
        colorSwatches += '</div>';
    }
    
    card.innerHTML = `
        <div class="product-image">
            <img src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80" alt="${product.name}">
        </div>
        <div class="product-info">
            <h3 class="product-title">${product.name}</h3>
            <p class="product-description">${product.description.substring(0, 80)}...</p>
            ${colorSwatches}
            <p class="product-price">${formattedPrice}</p>
            <div class="product-actions">
                <button class="btn btn-primary view-detail" data-id="${product._id}">Xem Chi Tiết</button>
                <button class="btn btn-outline design-btn" data-id="${product._id}">Thiết Kế</button>
            </div>
        </div>
    `;
    
    // Add event listeners to buttons
    card.querySelector('.view-detail').addEventListener('click', function() {
        showProductDetail(this.getAttribute('data-id'));
    });
    
    card.querySelector('.design-btn').addEventListener('click', function() {
        startDesign(this.getAttribute('data-id'));
    });
    
    return card;
}

// Filter products by category
function filterProducts(filter) {
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        if (filter === 'all' || card.getAttribute('data-type') === filter) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Show product detail modal
async function showProductDetail(productId) {
    try {
        const response = await fetch(`http://localhost:5000/api/product/${productId}`);
        const product = await response.json();
        
        displayProductDetail(product);
        openModal();
    } catch (error) {
        console.error('Error loading product detail:', error);
        alert('Không thể tải thông tin sản phẩm. Vui lòng thử lại sau.');
    }
}

// Display product detail in modal
function displayProductDetail(product) {
    const modalContent = document.getElementById('modal-product-detail');
    
    // Determine display name based on type
    let typeName = '';
    switch(product.type) {
        case 't-shirt':
            typeName = 'Áo Phông';
            break;
        case 'sweater':
            typeName = 'Sweater';
            break;
        case 'hoodie':
            typeName = 'Hoodie';
            break;
        default:
            typeName = product.type;
    }
    
    // Format price
    const formattedPrice = new Intl.NumberFormat('vi-VN').format(product.basePrice) + '₫';
    
    // Create color options
    let colorOptions = '';
    if (product.colors && product.colors.length > 0) {
        product.colors.forEach((color, index) => {
            const activeClass = index === 0 ? 'active' : '';
            colorOptions += `<div class="color-option ${activeClass}" style="background-color: ${getColorHex(color)}" data-color="${color}" title="${color}"></div>`;
        });
    }
    
    // Create size options
    let sizeOptions = '';
    if (product.sizes && product.sizes.length > 0) {
        product.sizes.forEach((size, index) => {
            const activeClass = index === 0 ? 'active' : '';
            sizeOptions += `<div class="size-option ${activeClass}" data-size="${size}">${size}</div>`;
        });
    }
    
    // Create features list
    let featuresList = '';
    if (product.features && product.features.length > 0) {
        featuresList = '<h4>Đặc điểm nổi bật:</h4><ul>';
        product.features.forEach(feature => {
            featuresList += `<li><i class="fas fa-check"></i> ${feature}</li>`;
        });
        featuresList += '</ul>';
    }
    
    modalContent.innerHTML = `
        <div class="product-detail">
            <div class="product-detail-images">
                <img src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="${product.name}">
                <div class="image-thumbnails">
                    <!-- Thumbnails would go here -->
                </div>
            </div>
            <div class="product-detail-info">
                <h2 class="product-detail-title">${product.name}</h2>
                <p class="product-detail-type">${typeName}</p>
                <p class="product-detail-price">${formattedPrice}</p>
                <p class="product-detail-description">${product.description}</p>
                
                ${featuresList}
                
                <div class="color-selector">
                    <h4>Chọn màu:</h4>
                    <div class="color-options">
                        ${colorOptions}
                    </div>
                </div>
                
                <div class="size-selector">
                    <h4>Chọn kích cỡ:</h4>
                    <div class="size-options">
                        ${sizeOptions}
                    </div>
                </div>
                
                <div class="product-detail-actions">
                    <button class="btn btn-primary add-to-cart" data-id="${product._id}">Thêm Vào Giỏ Hàng</button>
                    <button class="btn btn-secondary start-design" data-id="${product._id}">Bắt Đầu Thiết Kế</button>
                </div>
            </div>
        </div>
    `;
    
    // Add event listeners for color and size selection
    modalContent.querySelectorAll('.color-option').forEach(option => {
        option.addEventListener('click', function() {
            modalContent.querySelectorAll('.color-option').forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    modalContent.querySelectorAll('.size-option').forEach(option => {
        option.addEventListener('click', function() {
            modalContent.querySelectorAll('.size-option').forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // Add to cart button
    modalContent.querySelector('.add-to-cart').addEventListener('click', function() {
        const productId = this.getAttribute('data-id');
        const selectedColor = modalContent.querySelector('.color-option.active').getAttribute('data-color');
        const selectedSize = modalContent.querySelector('.size-option.active').getAttribute('data-size');
        
        addToCart(productId, selectedColor, selectedSize);
    });
    
    // Start design button
    modalContent.querySelector('.start-design').addEventListener('click', function() {
        const productId = this.getAttribute('data-id');
        startDesign(productId);
    });
}

// Add item to cart
function addToCart(productId, color, size) {
    let cart = JSON.parse(localStorage.getItem('ixubun-cart')) || [];
    
    // Check if item already exists in cart
    const existingItemIndex = cart.findIndex(item => 
        item.productId === productId && 
        item.color === color && 
        item.size === size
    );
    
    if (existingItemIndex >= 0) {
        // Increase quantity
        cart[existingItemIndex].quantity += 1;
    } else {
        // Add new item
        cart.push({
            productId: productId,
            color: color,
            size: size,
            quantity: 1,
            addedAt: new Date().toISOString()
        });
    }
    
    localStorage.setItem('ixubun-cart', JSON.stringify(cart));
    updateCartCount();
    
    alert('Sản phẩm đã được thêm vào giỏ hàng!');
    closeModal();
}

// Update cart count in header
function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const cart = JSON.parse(localStorage.getItem('ixubun-cart')) || [];
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
}

// Open modal
function openModal() {
    const modal = document.getElementById('product-modal');
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Prevent scrolling
    }
}

// Close modal
function closeModal() {
    const modal = document.getElementById('product-modal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto'; // Re-enable scrolling
    }
}

// Start design tool
function startDesign(productId) {
    // Close modal if open
    closeModal();
    
    // In a full implementation, this would redirect to the design tool page
    // For now, show an alert
    alert(`Bắt đầu thiết kế cho sản phẩm ID: ${productId}\n\nTrong phiên bản đầy đủ, bạn sẽ được chuyển đến công cụ thiết kế với các tính năng:\n- Upload hình ảnh\n- Thêm văn bản\n- Chọn từ thư viện họa tiết\n- Xem trước trên áo`);
    
    // Scroll to design tool section
    const designToolSection = document.getElementById('design-tool');
    if (designToolSection) {
        window.scrollTo({
            top: designToolSection.offsetTop - 80,
            behavior: 'smooth'
        });
    }
}

// Helper function to get color hex code
function getColorHex(colorName) {
    const colorMap = {
        'Trắng': '#FFFFFF',
        'Đen': '#000000',
        'Xám': '#808080',
        'Xanh Navy': '#000080',
        'Đỏ': '#FF0000',
        'Xanh rêu': '#78866B',
        'Hồng pastel': '#FFD1DC',
        'Nâu': '#A52A2A',
        'Xanh đậm': '#003366'
    };
    
    return colorMap[colorName] || '#CCCCCC';
}

// Initialize design preview canvas
function initDesignPreview() {
    const canvas = document.getElementById('preview-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Draw a simple t-shirt preview
    drawTshirtPreview(ctx, canvas.width, canvas.height);
}

// Draw a t-shirt on canvas
function drawTshirtPreview(ctx, width, height) {
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Draw t-shirt body (light gray)
    ctx.fillStyle = '#F0F0F0';
    ctx.beginPath();
    ctx.ellipse(width/2, height/2, width/3, height/2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw neck
    ctx.fillStyle = '#F0F0F0';
    ctx.beginPath();
    ctx.ellipse(width/2, height/3.5, width/8, height/12, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw sleeves
    ctx.fillStyle = '#F0F0F0';
    // Left sleeve
    ctx.beginPath();
    ctx.ellipse(width/4, height/2.2, width/10, height/8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Right sleeve
    ctx.beginPath();
    ctx.ellipse(width*3/4, height/2.2, width/10, height/8, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Add sample design text
    ctx.fillStyle = '#FF6B6B';
    ctx.font = 'bold 24px Montserrat';
    ctx.textAlign = 'center';
    ctx.fillText('ixubuN', width/2, height/2);
    
    ctx.fillStyle = '#4ECDC4';
    ctx.font = 'bold 18px Montserrat';
    ctx.fillText('Studio', width/2, height/2 + 30);
}