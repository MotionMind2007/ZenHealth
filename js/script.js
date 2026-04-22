document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Navbar Scroll Effect ---
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // --- 2. Mobile Menu Toggle ---
    const hamburger = document.querySelector('.hamburger');
    const mobileMenu = document.querySelector('.mobile-menu');
    let isMenuOpen = false;

    hamburger.addEventListener('click', () => {
        isMenuOpen = !isMenuOpen;
        if (isMenuOpen) {
            mobileMenu.classList.add('active');
            hamburger.innerHTML = '<i class="fas fa-times"></i>';
        } else {
            mobileMenu.classList.remove('active');
            hamburger.innerHTML = '<i class="fas fa-bars"></i>';
        }
    });

    // Close menu when a link is clicked
    const mobileLinks = document.querySelectorAll('.mobile-menu a');
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('active');
            hamburger.innerHTML = '<i class="fas fa-bars"></i>';
            isMenuOpen = false;
        });
    });

    // --- 3. Scroll Reveal Animations ---
    const revealElements = document.querySelectorAll('.reveal');

    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Optional: Stop observing once revealed
                // observer.unobserve(entry.target); 
            }
        });
    };

    const revealOptions = {
        threshold: 0.15, // Trigger when 15% of element is visible
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver(revealCallback, revealOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // --- 4. Smooth Scrolling for Anchor Links ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if(targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if(targetElement) {
                const headerOffset = 80;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        
                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            }
        });
    });

    // --- 5. Global Cart State & Logic ---
    let cartItems = [];
    const cartIconBtn = document.querySelector('.cart-icon');
    const cartCountElement = document.querySelector('.cart-count');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartSidebar = document.getElementById('cart-sidebar');
    const closeCartBtn = document.getElementById('close-cart');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalPrice = document.getElementById('cart-total-price');

    // Open/Close Cart Functions
    if(cartIconBtn) {
        cartIconBtn.addEventListener('click', () => {
            cartSidebar.classList.add('active');
            cartOverlay.classList.add('active');
        });
    }
    if(closeCartBtn) {
        closeCartBtn.addEventListener('click', () => {
            cartSidebar.classList.remove('active');
            cartOverlay.classList.remove('active');
        });
    }
    if(cartOverlay) {
        cartOverlay.addEventListener('click', () => {
            cartSidebar.classList.remove('active');
            cartOverlay.classList.remove('active');
        });
    }

    // Function to Add Item to Cart Array
    function addToCart(product) {
        const existing = cartItems.find(i => i.id === product.id);
        if (existing) {
            existing.qty += 1;
        } else {
            cartItems.push({...product, qty: 1});
        }
        updateCartUI();
        
        // Cart Icon Pop Animation
        cartIconBtn.style.transform = 'scale(1.3)';
        cartIconBtn.style.color = 'var(--secondary)';
        setTimeout(() => {
            cartIconBtn.style.transform = 'scale(1)';
            cartIconBtn.style.color = 'var(--dark)';
        }, 300);
        
        // Auto open cart sidebar to give visual feedback
        cartSidebar.classList.add('active');
        cartOverlay.classList.add('active');
    }

    // Function to handle quantity change
    function changeQty(id, change) {
        const item = cartItems.find(i => i.id === id);
        if (item) {
            item.qty += change;
            if (item.qty <= 0) {
                cartItems = cartItems.filter(i => i.id !== id);
            }
            updateCartUI();
        }
    }

    // Update Cart UI visually
    function updateCartUI() {
        // Calculate Count and Total Price
        const totalItems = cartItems.reduce((sum, item) => sum + item.qty, 0);
        cartCountElement.textContent = totalItems;
        
        const totalPrice = cartItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
        cartTotalPrice.textContent = `$${totalPrice.toFixed(2)}`;

        // Render Cart Items
        cartItemsContainer.innerHTML = '';
        if (cartItems.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart-msg">
                    <i class="fas fa-shopping-basket" style="font-size: 40px; color: #dfe4ea; margin-bottom: 10px;"></i>
                    <p>Your cart is empty.</p>
                </div>`;
            return;
        }

        cartItems.forEach(item => {
            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <img src="${item.image}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1550572017-edb9ca39d0ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=50px&q=80'">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                    <div class="cart-item-actions">
                        <div class="qty-controls">
                            <button class="qty-btn calc-minus" data-id="${item.id}">-</button>
                            <span class="qty-val">${item.qty}</span>
                            <button class="qty-btn calc-plus" data-id="${item.id}">+</button>
                        </div>
                        <button class="remove-item" data-id="${item.id}"><i class="fas fa-trash-alt"></i></button>
                    </div>
                </div>
            `;
            cartItemsContainer.appendChild(div);
        });

        // Re-bind listeners for the newly injected -, +, Delete buttons
        document.querySelectorAll('.calc-minus').forEach(btn => {
            btn.addEventListener('click', (e) => changeQty(parseInt(e.target.dataset.id), -1));
        });
        document.querySelectorAll('.calc-plus').forEach(btn => {
            btn.addEventListener('click', (e) => changeQty(parseInt(e.target.dataset.id), 1));
        });
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.dataset.id);
                cartItems = cartItems.filter(item => item.id !== id);
                updateCartUI();
            });
        });
    }

    // --- 6. Fetch and Render Medicines from JSON ---
    const productGrid = document.getElementById('product-list');
    if (productGrid) {
        fetch('data/medicines.json')
            .then(response => response.json())
            .then(data => {
                const medicines = data.medicines;
                productGrid.innerHTML = ''; // Clear loading text/state

                medicines.forEach((med, index) => {
                    // Stagger animation based on index (1 to 4 pattern)
                    const delayClass = `delay-${(index % 4) + 1}`;
                    
                    // Old Price logic
                    const oldPriceHTML = med.oldPrice ? `<span class="old-price">$${med.oldPrice.toFixed(2)}</span>` : '';
                    
                    // Discount badge logic
                    let discountBadge = '';
                    if(med.oldPrice && med.oldPrice > med.price) {
                        const percent = Math.round((1 - (med.price / med.oldPrice)) * 100);
                        discountBadge = `<div class="badge-discount">-${percent}%</div>`;
                    }

                    // Rating stars logic
                    let starsHTML = '';
                    const fullStars = Math.floor(med.rating);
                    const halfStar = (med.rating % 1 !== 0);
                    for(let i=0; i<5; i++){
                        if(i < fullStars) starsHTML += '<i class="fas fa-star"></i>';
                        else if(i === fullStars && halfStar) starsHTML += '<i class="fas fa-star-half-alt"></i>';
                        else starsHTML += '<i class="far fa-star"></i>';
                    }

                    // Create Card Element
                    const card = document.createElement('div');
                    card.className = `product-card reveal zoom-in ${delayClass}`;
                    card.innerHTML = `
                        <div class="product-img-wrapper">
                            <!-- Fallback image used if URL fails -->
                            <img src="${med.image}" alt="${med.name}" onerror="this.src='https://images.unsplash.com/photo-1550572017-edb9ca39d0ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'">
                            ${discountBadge}
                            <div class="product-actions slide-up-hover">
                                <button class="action-btn"><i class="fas fa-heart"></i></button>
                                <button class="action-btn add-to-cart-dynamic"><i class="fas fa-shopping-cart"></i></button>
                            </div>
                        </div>
                        <div class="product-info">
                            <span class="category-tag">${med.category}</span>
                            <h4>${med.name}</h4>
                            <div class="rating">${starsHTML}</div>
                            <div class="price-row">
                                <span class="price">$${med.price.toFixed(2)}</span>
                                ${oldPriceHTML}
                            </div>
                        </div>
                    `;

                    productGrid.appendChild(card);
                    
                    // Make new dynamic cards work with the scroll reveal observer
                    revealObserver.observe(card);

                    // Add cart click listener for dynamically generated buttons
                    const addBtn = card.querySelector('.add-to-cart-dynamic');
                    addBtn.addEventListener('click', function(e) {
                        e.preventDefault();
                        addToCart({
                            id: med.id,
                            name: med.name,
                            price: med.price,
                            image: med.image
                        });
                    });
                });
            })
            .catch(error => {
                console.error('Error fetching data:', error);
            });
    }

    // --- 7. Fake Prescription Upload System ---
    const uploadBtn = document.getElementById('upload-btn');
    const modal = document.getElementById('prescription-modal');
    const closeModal = document.getElementById('close-modal');
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('file-input');
    const fileInfoArea = document.getElementById('file-info');
    const fileNameSpan = document.getElementById('file-name');
    const submitUpload = document.getElementById('submit-upload');
    const progressContainer = document.getElementById('upload-progress-container');
    const progressBar = document.getElementById('upload-progress');
    const statusText = document.getElementById('upload-status');
    const removeFileBtn = document.getElementById('remove-file');

    if (uploadBtn && modal) {
        // Open Modal
        uploadBtn.addEventListener('click', (e) => {
            e.preventDefault();
            modal.classList.add('active');
            resetUploadState();
        });

        // Close Modal
        closeModal.addEventListener('click', () => {
            modal.classList.remove('active');
        });

        // Click outside to close
        modal.addEventListener('click', (e) => {
            if(e.target === modal) modal.classList.remove('active');
        });

        // Trigger file input
        uploadArea.addEventListener('click', () => {
            fileInput.click();
        });

        // Handle File Selection
        fileInput.addEventListener('change', function() {
            if (this.files && this.files[0]) {
                const file = this.files[0];
                fileNameSpan.textContent = file.name;
                uploadArea.classList.add('hidden');
                fileInfoArea.classList.remove('hidden');
                submitUpload.disabled = false;
            }
        });

        // Remove Selection
        removeFileBtn.addEventListener('click', () => {
            resetUploadState();
        });

        // Handle Submit Mock
        submitUpload.addEventListener('click', () => {
            submitUpload.disabled = true;
            removeFileBtn.style.display = 'none'; // Hide remove during upload
            progressContainer.classList.remove('hidden');
            statusText.textContent = "Uploading: 0%";
            statusText.style.color = 'var(--text-main)';
            progressBar.style.background = 'linear-gradient(90deg, var(--primary), var(--secondary))';
            
            let progress = 0;
            const interval = setInterval(() => {
                progress += Math.floor(Math.random() * 15) + 5; // Random jump 5-20%
                
                if (progress >= 100) {
                    progress = 100;
                    clearInterval(interval);
                    
                    // Success state
                    progressBar.style.width = '100%';
                    progressBar.style.background = 'var(--secondary)';
                    statusText.textContent = 'Prescription Successfully Uploaded! \u2714\uFE0F';
                    statusText.style.color = 'var(--secondary)';
                    
                    // Close modal and reset after a delay
                    setTimeout(() => {
                        modal.classList.remove('active');
                    }, 2500);
                } else {
                    progressBar.style.width = progress + '%';
                    statusText.textContent = `Uploading: ${progress}%`;
                }
            }, 300);
        });

        // Helper to reset states
        function resetUploadState() {
            fileInput.value = '';
            uploadArea.classList.remove('hidden');
            fileInfoArea.classList.add('hidden');
            progressContainer.classList.add('hidden');
            submitUpload.disabled = true;
            progressBar.style.width = '0%';
            removeFileBtn.style.display = 'block';
        }
    }
});
