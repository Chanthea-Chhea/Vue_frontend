<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import authService from '../api/auth'
import api from '../api/axios'
import wishlistService from '../api/wishlist'
import { useCartStore } from '../stores/cart'

interface Product {
  id: number
  name: string
  description: string
  price: number
  image_url?: string
}

const router = useRouter()
const products = ref<Product[]>([])
const loading = ref(true)
const error = ref('')
const isAuthenticated = computed(() => authService.isAuthenticated())
const searchQuery = ref('')
const wishlistItems = ref<Set<number>>(new Set())
const addingToCart = ref<Set<number>>(new Set())
const { addToCart: addToCartStore } = useCartStore()

const fetchProducts = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const response = await api.get('/products')
    console.log('API Response:', response)
    console.log('Response data:', response.data)
    
    // Handle paginated response structure
    if (response.data.data && Array.isArray(response.data.data)) {
      products.value = response.data.data
      console.log('Products from paginated data:', products.value.length)
    } else if (Array.isArray(response.data)) {
      products.value = response.data
      console.log('Products from direct array:', products.value.length)
    } else {
      console.error('Unexpected response structure:', response.data)
      error.value = 'Unexpected response format from server'
      return
    }
    
    console.log('Products loaded:', products.value.length)
  } catch (err: any) {
    console.error('Error fetching products:', err)
    console.error('Error response:', err.response)
    error.value = 'Failed to load products: ' + (err.response?.data?.message || err.message || 'Unknown error')
  } finally {
    loading.value = false
  }
}

const handleProductClick = (product: Product) => {
  if (!isAuthenticated.value) {
    router.push('/login')
  } else {
    router.push(`/products/${product.id}`)
  }
}

const toggleWishlist = async (productId: number, event: Event) => {
  event.stopPropagation()
  
  if (!isAuthenticated.value) {
    router.push('/login')
    return
  }

  try {
    if (wishlistItems.value.has(productId)) {
      await wishlistService.removeFromWishlist(productId)
      wishlistItems.value.delete(productId)
    } else {
      await wishlistService.addToWishlist(productId)
      wishlistItems.value.add(productId)
    }
  } catch (err) {
    console.error('Error toggling wishlist:', err)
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

const loadWishlist = async () => {
  if (!isAuthenticated.value) return
  
  try {
    const response = await wishlistService.getWishlist()
    const wishlist = response.wishlist || response
    wishlistItems.value = new Set(wishlist.map((item: any) => item.product_id || item.id))
  } catch (err) {
    console.error('Error loading wishlist:', err)
  }
}

const filteredProducts = computed(() => {
  if (!searchQuery.value) {
    return products.value
  }
  const query = searchQuery.value.toLowerCase()
  return products.value.filter(product => 
    product.name.toLowerCase().includes(query) ||
    product.description.toLowerCase().includes(query)
  )
})

onMounted(() => {
  console.log('HomeView mounted')
  fetchProducts()
  loadWishlist()
})
</script>

<template>
  <div class="home">
    <section class="hero">
      <div class="hero-content">
        <h1>Welcome to ShopHub</h1>
        <p>Your one-stop destination for premium products</p>
      </div>
    </section>

    <section class="products-section">
      <div class="products-container">
        <div class="search-container">
          <input 
            type="text" 
            v-model="searchQuery" 
            placeholder="Search products..." 
            class="search-input"
          />
        </div>

        <div v-if="loading" class="loading">
          <p>Loading products...</p>
        </div>
        <div v-else-if="error" class="error">
          <p>{{ error }}</p>
          <p class="error-note">Note: Make sure Laravel backend is running at http://localhost:8000</p>
          <button @click="fetchProducts">Retry</button>
        </div>
        <template v-else>
          <h2 class="section-title">Our Products</h2>
          <div v-if="filteredProducts.length === 0" class="no-products">
            <p>No products found</p>
          </div>
          <div v-else class="products-grid">
            <div 
              v-for="product in filteredProducts" 
              :key="product.id" 
              class="product-card"
              @click="handleProductClick(product)"
            >
              <button 
                class="wishlist-btn"
                @click="toggleWishlist(product.id, $event)"
                :class="{ active: wishlistItems.has(product.id) }"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
              </button>
              
              <div class="product-image">
                <img v-if="product.image_url" :src="product.image_url" :alt="product.name" />
                <div v-else class="no-image">No Image</div>
              </div>
              
              <div class="product-info">
                <h3>{{ product.name }}</h3>
                <p class="description">{{ product.description }}</p>
                <p class="price">${{ product.price }}</p>
                <button 
                  class="buy-btn"
                  @click="addToCart(product.id, $event)"
                  :disabled="addingToCart.has(product.id)"
                >
                  {{ addingToCart.has(product.id) ? 'Adding...' : 'Buy Now' }}
                </button>
              </div>
            </div>
          </div>
        </template>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home {
  width: 100%;
  min-height: 100vh;
  background: #f5f5f5;
  padding: 0;
  margin: 0;
}

.hero {
  background: linear-gradient(135deg, #42b983 0%, #35495e 100%);
  padding: 4rem 0;
  text-align: center;
  color: white;
}

.hero-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 2rem;
}

.hero-content h1 {
  font-size: 48px;
  margin-bottom: 1rem;
}

.hero-content p {
  font-size: 20px;
  opacity: 0.9;
}

.products-section {
  width: 100%;
  padding: 3rem 0;
}

.products-container {
  width: 100%;
  padding: 0 2rem;
}

.search-container {
  margin-bottom: 2rem;
}

.search-input {
  width: 100%;
  padding: 12px 20px;
  border: 2px solid #e3e8f2;
  border-radius: 8px;
  font-size: 16px;
  transition: all 0.3s;
}

.search-input:focus {
  outline: none;
  border-color: #42b983;
  box-shadow: 0 0 0 3px rgba(66, 185, 131, 0.1);
}

.search-input::placeholder {
  color: #94a3b8;
}

.section-title {
  font-size: 32px;
  margin-bottom: 2rem;
  color: #333;
  text-align: center;
}

.loading, .error, .no-products {
  text-align: center;
  padding: 40px;
  color: #666;
}

.error-note {
  font-size: 14px;
  color: #999;
  margin-top: 10px;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 2rem;
}

.product-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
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

.description {
  color: #666;
  font-size: 14px;
  margin: 0 0 1rem 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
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

.product-card {
  position: relative;
}
</style>