<template>
  <footer class="footer">
    <div class="footer-content">
      <div class="footer-section">
        <h3>ShopHub</h3>
        <p>Your one-stop destination for premium products</p>
      </div>
      
      <div class="footer-section">
        <h4>Quick Links</h4>
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/products">Products</a></li>
          <li><a href="/wishlist">Wishlist</a></li>
          <li><a href="/cart">Cart</a></li>
        </ul>
      </div>
      
      <div class="footer-section">
        <h4>Customer Service</h4>
        <ul>
          <li><a href="/contact">Contact Us</a></li>
          <li><a href="/faq">FAQ</a></li>
          <li><a href="/shipping">Shipping Info</a></li>
          <li><a href="/returns">Returns</a></li>
        </ul>
      </div>
      
      <div class="footer-section">
        <h4>Connect With Us</h4>
        <div class="social-links">
          <a href="#" class="social-link">Facebook</a>
          <a href="#" class="social-link">Twitter</a>
          <a href="#" class="social-link">Instagram</a>
          <a href="#" class="social-link">LinkedIn</a>
        </div>
      </div>
    </div>
    
    <div class="footer-bottom">
      <p>&copy; 2024 ShopHub. All rights reserved.</p>
    </div>
  </footer>
</template>

<script setup lang="ts">
</script>

<style scoped>
.footer {
  background: #1a1a2e;
  color: #ffffff;
  padding: 3rem 0 1rem;
  margin-top: auto;
}

.footer-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 2rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
}

.footer-section h3 {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 1rem;
  color: #42b983;
}

.footer-section h4 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 1rem;
  color: #ffffff;
}

.footer-section p {
  color: #b0b0b0;
  line-height: 1.6;
  margin: 0;
}

.footer-section ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-section ul li {
  margin-bottom: 0.5rem;
}

.footer-section ul li a {
  color: #b0b0b0;
  text-decoration: none;
  transition: color 0.3s;
}

.footer-section ul li a:hover {
  color: #42b983;
}

.social-links {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.social-link {
  color: #b0b0b0;
  text-decoration: none;
  transition: color 0.3s;
}

.social-link:hover {
  color: #42b983;
}

.footer-bottom {
  max-width: 1400px;
  margin: 2rem auto 0;
  padding: 1.5rem 2rem 0;
  border-top: 1px solid #2a2a4a;
  text-align: center;
}

.footer-bottom p {
  color: #b0b0b0;
  margin: 0;
  font-size: 14px;
}

@media (max-width: 768px) {
  .footer {
    padding: 2rem 0 1rem;
  }
  
  .footer-content {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
  
  .footer-section {
    text-align: center;
  }
  
  .social-links {
    flex-direction: row;
    justify-content: center;
    gap: 1rem;
  }
}
</style>