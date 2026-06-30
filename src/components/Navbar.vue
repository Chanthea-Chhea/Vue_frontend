<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import authService from '../api/auth'
import { useCartStore } from '../stores/cart'

const router = useRouter()
const isAuthenticated = computed(() => authService.isAuthenticated())
const user = computed(() => authService.getUser())
const { cartCount, loadCart } = useCartStore()

const handleLogout = async () => {
  await authService.logout()
  router.push('/login')
}

onMounted(() => {
  if (isAuthenticated.value) {
    loadCart()
  }
})
</script>

<template>
  <nav class="navbar">
    <div class="navbar-container">
      <div class="logo-section">
        <div class="logo-icon">🛒</div>
        <span class="platform-name">ShopHub</span>
      </div>
      
      <div class="nav-links">
        <router-link to="/" class="nav-link">Home</router-link>
        
        <template v-if="isAuthenticated">
          <router-link to="/products" class="nav-link">Products</router-link>
          <router-link to="/categories" class="nav-link">Categories</router-link>
          <router-link to="/wishlist" class="nav-link">❤️ Favorites</router-link>
          <router-link to="/cart" class="nav-link cart-link">
            🛒 Cart
            <span v-if="cartCount > 0" class="cart-badge">{{ cartCount }}</span>
          </router-link>
          <router-link to="/settings" class="nav-link">⚙️ Settings</router-link>
          <button @click="handleLogout" class="logout-btn">Logout</button>
        </template>
        
        <template v-else>
          <router-link to="/login" class="nav-link auth-btn login-btn">Login</router-link>
          <router-link to="/register" class="nav-link auth-btn register-btn">Register</router-link>
        </template>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  width: 100%;
  background: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.navbar-container {
  width: 100%;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  font-size: 28px;
}

.platform-name {
  font-size: 24px;
  font-weight: 700;
  color: #333;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 20px;
}

.nav-link {
  color: #333;
  text-decoration: none;
  font-weight: 500;
  padding: 8px 16px;
  border-radius: 4px;
  transition: background 0.3s;
}

.nav-link:hover {
  background: #f0f0f0;
}

.cart-link {
  position: relative;
}

.cart-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  background: #e74c3c;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
}

.nav-link.router-link-active {
  color: #42b983;
  font-weight: 600;
}

.auth-btn {
  padding: 8px 20px;
  border-radius: 4px;
  font-weight: 600;
}

.login-btn {
  background: #42b983;
  color: white;
}

.login-btn:hover {
  background: #3aa876;
}

.register-btn {
  background: #35495e;
  color: white;
}

.register-btn:hover {
  background: #2c3e50;
}

.logout-btn {
  padding: 8px 16px;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
}

.logout-btn:hover {
  background: #c0392b;
}

@media (max-width: 768px) {
  .navbar-container {
    padding: 1rem;
  }
  
  .nav-links {
    gap: 10px;
  }
  
  .nav-link {
    padding: 6px 12px;
    font-size: 14px;
  }
}
</style>
