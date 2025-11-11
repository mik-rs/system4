// Product Carousel
document.addEventListener('DOMContentLoaded', function() {
  const productLayout = document.querySelector('.product-layout');
  const productCards = document.querySelectorAll('.product-card');
  const prevBtn = document.querySelector('.carousel-btn.prev');
  const nextBtn = document.querySelector('.carousel-btn.next');
  
  let currentIndex = 0; // Start at first product (index 0 = product 1)
  const totalProducts = productCards.length; // Total: 4 products
  const visibleProducts = 3; // Show 3 at a time
  let isAnimating = false;
  
  // Initialize carousel - starts showing products 1, 2, 3
  function initCarousel() {
    console.log('Initial view: Products 1, 2, 3');
    updateCarousel(false);
  }
  
  // Update carousel display
  function updateCarousel(animate = true) {
    if (isAnimating) return;
    
    if (animate) {
      isAnimating = true;
      productLayout.classList.add('sliding');
    }
    
    // Remove all classes first
    productCards.forEach((card, index) => {
      card.classList.remove('active', 'featured', 'slide-left', 'slide-center', 'slide-right');
      card.style.opacity = '0';
      card.style.transform = 'scale(0.9) translateY(20px)';
    });
    
    // Show 3 products with positions
    const displayedProducts = [];
    let featuredProduct = null;
    
    for (let i = 0; i < visibleProducts; i++) {
      const index = (currentIndex + i) % totalProducts;
      const card = productCards[index];
      card.classList.add('active');
      displayedProducts.push(index + 1); // Store product numbers (1-based)
      
      // Position classes
      if (i === 0) {
        card.classList.add('slide-left');
      } else if (i === 1) {
        card.classList.add('slide-center', 'featured');
        featuredProduct = index + 1; // Track which product is featured
      } else if (i === 2) {
        card.classList.add('slide-right');
      }
    }
    
    // Log the sequence
    if (animate) {
      console.log(`Showing: [${displayedProducts[0]}] ${displayedProducts[1]} [${displayedProducts[2]}] - Center/Featured: Product ${featuredProduct}`);
    } else {
      console.log(`Initial: [${displayedProducts[0]}] ${displayedProducts[1]} [${displayedProducts[2]}] - Center/Featured: Product ${featuredProduct}`);
    }
    
    // Animate in
    setTimeout(() => {
      productCards.forEach((card) => {
        if (card.classList.contains('active')) {
          card.style.opacity = '1';
          // Featured card gets special transform
          if (card.classList.contains('featured')) {
            card.style.transform = 'scale(1.08) translateY(0)';
          } else {
            card.style.transform = 'scale(1) translateY(0)';
          }
        }
      });
      
      if (animate) {
        setTimeout(() => {
          productLayout.classList.remove('sliding');
          isAnimating = false;
        }, 400);
      }
    }, 50);
  }
  
  // Next button - move one product forward
  nextBtn.addEventListener('click', function() {
    if (isAnimating) return;
    currentIndex = (currentIndex + 1) % totalProducts;
    updateCarousel(true);
  });
  
  // Previous button - move one product backward
  prevBtn.addEventListener('click', function() {
    if (isAnimating) return;
    currentIndex = (currentIndex - 1 + totalProducts) % totalProducts;
    updateCarousel(true);
  });
  
  // Keyboard navigation
  document.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowLeft') {
      prevBtn.click();
    } else if (e.key === 'ArrowRight') {
      nextBtn.click();
    }
  });
  
  // Touch swipe support for mobile
  let touchStartX = 0;
  let touchEndX = 0;
  
  productLayout.addEventListener('touchstart', function(e) {
    touchStartX = e.changedTouches[0].screenX;
  }, false);
  
  productLayout.addEventListener('touchend', function(e) {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, false);
  
  function handleSwipe() {
    if (touchEndX < touchStartX - 50) {
      // Swipe left - next
      nextBtn.click();
    }
    if (touchEndX > touchStartX + 50) {
      // Swipe right - prev
      prevBtn.click();
    }
  }
  
  // Initialize
  initCarousel();
});