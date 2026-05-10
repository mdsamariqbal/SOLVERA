document.addEventListener('DOMContentLoaded', () => {
  // Mobile Navigation
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      hamburger.innerHTML = navLinks.classList.contains('active') ? '&times;' : '&#9776;';
    });
  }

  // Header Scroll Effect
  const header = document.querySelector('header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Scroll Reveal Animations
  const reveals = document.querySelectorAll('.reveal');
  
  const revealOnScroll = () => {
    const windowHeight = window.innerHeight;
    const elementVisible = 150;
    
    reveals.forEach(reveal => {
      const elementTop = reveal.getBoundingClientRect().top;
      if (elementTop < windowHeight - elementVisible) {
        reveal.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', revealOnScroll);
  revealOnScroll(); // Trigger on load

  // Product Filtering and Sorting
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');
  const sortSelect = document.getElementById('sort-select');
  const productGrid = document.querySelector('.product-grid');

  if (filterBtns.length > 0 && productCards.length > 0 && sortSelect && productGrid) {
    const originalOrder = Array.from(productCards);

    // Filter functionality
    filterBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        
        filterBtns.forEach(b => b.classList.remove('active-filter'));
        btn.classList.add('active-filter');
        
        const filterValue = btn.getAttribute('data-filter');
        
        productCards.forEach(card => {
          if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
            card.classList.remove('hidden');
          } else {
            card.classList.add('hidden');
          }
        });
      });
    });

    // Sort functionality
    sortSelect.addEventListener('change', (e) => {
      const sortValue = e.target.value;
      const allCards = Array.from(productCards);
      
      let sortedCards;
      
      if (sortValue === 'featured') {
        sortedCards = [...originalOrder];
      } else {
        sortedCards = [...allCards].sort((a, b) => {
          const priceA = parseFloat(a.getAttribute('data-price'));
          const priceB = parseFloat(b.getAttribute('data-price'));
          
          if (sortValue === 'low-high') {
            return priceA - priceB;
          } else if (sortValue === 'high-low') {
            return priceB - priceA;
          }
          return 0;
        });
      }
      
      productGrid.innerHTML = '';
      sortedCards.forEach(card => productGrid.appendChild(card));
    });
  }

  // Cart Logic
  let cartItems = JSON.parse(localStorage.getItem('solvera_cart_items')) || [];
  
  const getCartCount = () => cartItems.reduce((total, item) => total + item.quantity, 0);
  const getCartTotal = () => cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  
  const cartCountDisplays = document.querySelectorAll('#cart-count');
  const updateCartDisplays = () => {
    cartCountDisplays.forEach(display => {
      display.textContent = getCartCount();
    });
    renderCartItems();
  };

  // Create Cart Sidebar UI
  let cartOverlay = document.createElement('div');
  cartOverlay.className = 'cart-overlay';
  document.body.appendChild(cartOverlay);

  let cartSidebar = document.createElement('div');
  cartSidebar.className = 'cart-sidebar';
  cartSidebar.innerHTML = `
    <div class="cart-header">
      <h2>My Cart</h2>
      <button class="close-cart">&times;</button>
    </div>
    <div class="cart-items"></div>
    <div class="cart-footer">
      <div class="cart-total">
        <span>Total:</span>
        <span class="total-price">$0</span>
      </div>
      <button class="btn btn-primary checkout-btn" onclick="alert('Checkout functionality coming soon!')">Checkout</button>
    </div>
  `;
  document.body.appendChild(cartSidebar);

  const cartItemsContainer = cartSidebar.querySelector('.cart-items');
  const cartTotalPrice = cartSidebar.querySelector('.total-price');
  const closeCartBtn = cartSidebar.querySelector('.close-cart');

  // Toggle Cart
  const toggleCart = (e) => {
    if (e) e.preventDefault();
    cartSidebar.classList.toggle('active');
    cartOverlay.classList.toggle('active');
  };

  const cartLinks = document.querySelectorAll('.cart-link');
  cartLinks.forEach(link => link.addEventListener('click', toggleCart));
  closeCartBtn.addEventListener('click', toggleCart);
  cartOverlay.addEventListener('click', toggleCart);

  // Render Cart Items
  const renderCartItems = () => {
    cartItemsContainer.innerHTML = '';
    
    if (cartItems.length === 0) {
      cartItemsContainer.innerHTML = '<p class="cart-empty-msg">Your cart is currently empty.</p>';
      cartTotalPrice.textContent = '$0';
      return;
    }

    cartItems.forEach((item, index) => {
      const itemEl = document.createElement('div');
      itemEl.className = 'cart-item';
      itemEl.innerHTML = `
        <img src="${item.image}" alt="${item.title}">
        <div class="cart-item-info">
          <div class="cart-item-title">${item.title}</div>
          <div class="cart-item-price">$${item.price.toLocaleString()} <span style="color:#666; font-size:0.8rem">x ${item.quantity}</span></div>
          <button class="remove-item" data-index="${index}">Remove</button>
        </div>
      `;
      cartItemsContainer.appendChild(itemEl);
    });

    cartTotalPrice.textContent = '$' + getCartTotal().toLocaleString();

    // Add remove listeners
    const removeBtns = cartItemsContainer.querySelectorAll('.remove-item');
    removeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'));
        cartItems.splice(idx, 1);
        localStorage.setItem('solvera_cart_items', JSON.stringify(cartItems));
        updateCartDisplays();
      });
    });
  };

  updateCartDisplays();

  // Create Toast Container
  let toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const showToast = (message) => {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastContainer.appendChild(toast);
    
    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  };

  // Add to Cart Buttons
  const addToCartBtns = document.querySelectorAll('.product-actions .btn');
  addToCartBtns.forEach(btn => {
    if (btn.textContent.trim() === 'Add to Cart') {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        
        const card = btn.closest('.product-card');
        if (!card) return;
        
        const title = card.querySelector('.product-title').textContent;
        const priceText = card.querySelector('.product-price').textContent;
        const price = parseInt(priceText.replace('$', '').replace(',', ''));
        const image = card.querySelector('.product-image').getAttribute('src');
        
        // Check if item exists
        const existingItem = cartItems.find(i => i.title === title);
        if (existingItem) {
          existingItem.quantity++;
        } else {
          cartItems.push({ title, price, image, quantity: 1 });
        }
        
        localStorage.setItem('solvera_cart_items', JSON.stringify(cartItems));
        updateCartDisplays();
        
        showToast(`${title} added to cart!`);
        
        // Visual feedback on button
        const originalText = btn.textContent;
        btn.textContent = 'Added!';
        btn.style.backgroundColor = 'var(--color-dark)';
        btn.style.color = 'white';
        
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.backgroundColor = '';
          btn.style.color = '';
        }, 2000);
      });
    }
  });

});
