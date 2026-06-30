<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import authService from '../api/auth'
import api from '../api/axios'
import { useCartStore } from '../stores/cart'

interface WishlistItem {
  id: number
  product: {
    id: number
    name: string
    price: number
    image_url?: string
  }
}

const router = useRouter()
const wishlist = ref<WishlistItem[]>([])
const loading = ref(true)
const error = ref('')
const isAuthenticated = computed(() => authService.isAuthenticated())
const addingToCart = ref<Set<number>>(new Set())
const { addToCart: addToCartStore } = useCartStore()

const fetchWishlist = async () => {
  if (!isAuthenticated.value) return
  
  try {
    const response = await api.get('/wishlist')
    wishlist.value = response.data || []
  } catch (err) {
    error.value = 'Failed to load wishlist'
    console.error('Error fetching wishlist:', err)
  } finally {
    loading.value = false
  }
}

const removeFromWishlist = async (productId: number) => {
  try {
    await api.delete(`/wishlist/${productId}`)
    wishlist.value = wishlist.value.filter(item => item.id !== productId)
  } catch (err) {
    console.error('Error removing from wishlist:', err)
  }
}

const addToCart = async (productId: number, event: Event) => {
  event.stopPropagation()
  
  if (!isAuthenticated.value) {
    router.push('/login')
    return
  }

  try {
    addingToCart.value.add(productId)
    await addToCartStore(productId, 1)
    alert('Product added to cart!')
  } catch (err) {
    console.error('Error adding to cart:', err)
    alert('Failed to add product to cart')
  } finally {
    addingToCart.value.delete(productId)
  }
}

onMounted(() => {
  fetchWishlist()
})
</script>

<template>
  <div class="wishlist-page">
    <div class="container">
      <h1>❤️ My Favorites</h1>
      
      <div v-if="!isAuthenticated" class="auth-required">
        <p>Please <router-link to="/login">login</router-link> to view your favorites</p>
      </div>
      
      <div v-else-if="loading" class="loading">
        <p>Loading favorites...</p>
      </div>
      <div v-else-if="error" class="error">
        <p>{{ error }}</p>
        <button @click="fetchWishlist">Retry</button>
      </div>
      <div v-else-if="wishlist.length === 0" class="empty-wishlist">
        <p>Your favorites list is empty</p>
        <router-link to="/products">Browse Products</router-link>
      </div>
        <div v-else class="wishlist-grid">
          <div 
            v-for="item in wishlist" 
            :key="item.id" 
            class="wishlist-item"
          >
            <button 
              class="wishlist-btn"
              @click="removeFromWishlist(item.id)"
              :class="{ active: true }"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
            </button>
            
            <div class="product-image">
              <img v-if="item.product && item.product.image_url" :src="item.product.image_url" :alt="item.product.name" />
              <div v-else class="no-image">No Image</div>
            </div>
            
            <div class="product-info">
              <h3>{{ item.product ? item.product.name : 'Unknown Product' }}</h3>
              <p class="price">${{ item.product ? item.product.price : '0' }}</p>
              <button 
                class="buy-btn"
                @click="addToCart(item.product.id, $event)"
                :disabled="addingToCart.has(item.product.id)"
              >
                {{ addingToCart.has(item.product.id) ? 'Adding...' : 'Buy Now' }}
              </button>
            </div>
          </div>
        </div>
    </div>
  </div>
</template>

<style scoped>
.wishlist-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 2rem;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

h1 {
  font-size: 36px;
  margin-bottom: 2rem;
  color: #333;
}

.auth-required, .loading, .error, .empty-wishlist {
  text-align: center;
  padding: 40px;
  color: #666;
}

.auth-required a, .empty-wishlist a {
  color: #42b983;
  text-decoration: none;
  font-weight: 600;
}

.wishlist-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 2rem;
}

.wishlist-item {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: relative;
}

.product-image {
  height: 200px;
  background: #f8f9fa;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.no-image {
  color: #ccc;
  font-size: 14px;
}

.product-info {
  padding: 1.5rem;
}

.product-info h3 {
  font-size: 18px;
  margin: 0 0 0.5rem 0;
  color: #333;
}

.price {
  font-size: 24px;
  font-weight: 700;
  color: #42b983;
  margin: 0 0 1rem 0;
}

.wishlist-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  background: white;
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  transition: all 0.3s;
  z-index: 10;
}

.wishlist-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.wishlist-btn.active {
  background: #e74c3c;
  color: white;
}

.wishlist-btn svg {
  width: 20px;
  height: 20px;
}

.buy-btn {
  width: 100%;
  padding: 12px;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s;
}

.buy-btn:hover:not(:disabled) {
  background: #3aa876;
}

.buy-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}
</style>
