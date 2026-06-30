<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import authService from '../api/auth'
import api from '../api/axios'
import cartService from '../api/cart'
import { useCartStore } from '../stores/cart'
import CheckoutModal from '../components/CheckoutModal.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'

interface CartItem {
  id: number
  quantity: number
  product: {
    id: number
    name: string
    price: number
    image_url?: string
  }
}

const router = useRouter()
const cart = ref<CartItem[]>([])
const loading = ref(true)
const isAuthenticated = computed(() => authService.isAuthenticated())
const { clearCart, loadCart: loadCartStore } = useCartStore()

const cartTotal = computed(() => {
  return cart.value.reduce((total, item) => {
    const price = item.product ? item.product.price : 0
    return total + (price * item.quantity)
  }, 0)
})

const fetchCart = async () => {
  if (!isAuthenticated.value) return
  
  try {
    cart.value = await cartService.getCart()
    // Also update the cart store for navbar badge
    await loadCartStore()
  } catch (err) {
    console.error('Error fetching cart:', err)
  } finally {
    loading.value = false
  }
}

const updateQuantity = async (itemId: number, quantity: number) => {
  try {
    await cartService.updateQuantity(itemId, quantity)
    const item = cart.value.find(item => item.id === itemId)
    if (item) {
      item.quantity = quantity
    }
  } catch (err) {
    console.error('Error updating cart:', err)
  }
}

const itemToDelete = ref<number | null>(null)
const showDeleteDialog = ref(false)

const confirmDelete = (itemId: number) => {
  itemToDelete.value = itemId
  showDeleteDialog.value = true
}

const handleDeleteConfirm = async () => {
  if (itemToDelete.value) {
    try {
      await cartService.removeFromCart(itemToDelete.value)
      cart.value = cart.value.filter(item => item.id !== itemToDelete.value)
    } catch (err) {
      console.error('Error removing from cart:', err)
    }
  }
  showDeleteDialog.value = false
  itemToDelete.value = null
}

const handleDeleteCancel = () => {
  showDeleteDialog.value = false
  itemToDelete.value = null
}

const showCheckoutModal = ref(false)

const checkout = async () => {
  showCheckoutModal.value = true
}

const handleCheckoutConfirm = async (orderData: { customer_name: string; address: string; phone: string; notes?: string }) => {
  try {
    await api.post('/checkout', orderData)
    alert('Thank you for your order!')
    showCheckoutModal.value = false
    // Reload cart from backend to ensure everything is in sync
    await fetchCart()
  } catch (err) {
    console.error('Error during checkout:', err)
    alert('Checkout failed. Please try again.')
  }
}

const handleCheckoutClose = () => {
  showCheckoutModal.value = false
}

onMounted(() => {
  fetchCart()
})
</script>

<template>
  <div class="cart-page">
    <div class="container">
      <h1>🛒 Shopping Cart</h1>
      
      <div v-if="!isAuthenticated" class="auth-required">
        <p>Please <router-link to="/login">login</router-link> to view your cart</p>
      </div>
      
      <div v-else-if="loading" class="loading">
        <p>Loading cart...</p>
      </div>
      <div v-else-if="cart.length === 0" class="empty-cart">
        <p>Your cart is empty</p>
        <router-link to="/products">Continue Shopping</router-link>
      </div>
      <div v-else class="cart-layout">
        <div class="cart-items-section">
          <h2>Cart Items</h2>
          <div class="cart-items">
            <div v-for="item in cart" :key="item.id" class="cart-item">
              <div class="product-image">
                <img v-if="item.product && item.product.image_url" :src="item.product.image_url" :alt="item.product.name" />
                <div v-else class="no-image">No Image</div>
              </div>
              <div class="item-details">
                <h3>{{ item.product ? item.product.name : 'Unknown Product' }}</h3>
                <p class="price">${{ item.product ? item.product.price : '0' }}</p>
                <div class="quantity-controls">
                  <button @click="updateQuantity(item.id, item.quantity - 1)" :disabled="item.quantity <= 1">-</button>
                  <span>{{ item.quantity }}</span>
                  <button @click="updateQuantity(item.id, item.quantity + 1)">+</button>
                </div>
                <p class="item-total">Item Total: ${{ ((item.product ? item.product.price : 0) * item.quantity).toFixed(2) }}</p>
              </div>
              <button @click="confirmDelete(item.id)" class="remove-btn">Remove</button>
            </div>
          </div>
        </div>
        
          <div class="cart-summary-section">
            <h2>Order Summary</h2>
            <div class="summary-items">
              <div v-for="item in cart" :key="item.id" class="summary-item">
                <div class="summary-item-info">
                  <span class="summary-item-name">{{ item.product ? item.product.name : 'Unknown' }}</span>
                  <div class="summary-item-details">
                    <span class="summary-item-qty">Quantity: {{ item.quantity }}</span>
                    <span class="summary-item-unit-price">Unit Price: ${{ item.product ? item.product.price : '0' }}</span>
                  </div>
                </div>
                <span class="summary-item-total">${{ ((item.product ? item.product.price : 0) * item.quantity).toFixed(2) }}</span>
              </div>
            </div>
          <div class="summary-divider"></div>
          <div class="summary-total">
            <span>Total:</span>
            <span class="total-amount">${{ cartTotal.toFixed(2) }}</span>
          </div>
          <button @click="checkout" class="checkout-btn">Proceed to Checkout</button>
        </div>
      </div>

      <CheckoutModal
        :show="showCheckoutModal"
        :cart-items="cart"
        :cart-total="cartTotal"
        @close="handleCheckoutClose"
        @confirm="handleCheckoutConfirm"
      />

      <ConfirmDialog
        :show="showDeleteDialog"
        title="Remove Item"
        message="Are you sure you want to remove this item from your cart?"
        @confirm="handleDeleteConfirm"
        @cancel="handleDeleteCancel"
      />
    </div>
  </div>
</template>

<style scoped>
.cart-page {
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

.auth-required, .loading, .empty-cart {
  text-align: center;
  padding: 40px;
  color: #666;
}

.auth-required a, .empty-cart a {
  color: #42b983;
  text-decoration: none;
  font-weight: 600;
}

.cart-layout {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 2rem;
  align-items: start;
}

.cart-items-section {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.cart-items-section h2 {
  font-size: 24px;
  margin-bottom: 1.5rem;
  color: #333;
}

.cart-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cart-item {
  display: flex;
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1rem;
  gap: 1rem;
  align-items: center;
}

.product-image {
  width: 100px;
  height: 100px;
  background: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.no-image {
  color: #ccc;
  font-size: 12px;
}

.item-details {
  flex: 1;
}

.item-details h3 {
  font-size: 16px;
  margin: 0 0 0.5rem 0;
  color: #333;
}

.price {
  font-size: 18px;
  font-weight: 700;
  color: #42b983;
  margin: 0 0 0.5rem 0;
}

.quantity-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 0.5rem;
}

.quantity-controls button {
  width: 28px;
  height: 28px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

.quantity-controls button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.quantity-controls span {
  font-weight: 700;
  min-width: 25px;
  text-align: center;
  color: #333;
  font-size: 16px;
}

.item-total {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.remove-btn {
  padding: 8px 16px;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  height: fit-content;
  font-size: 14px;
}

.remove-btn:hover {
  background: #c0392b;
}

.cart-summary-section {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 100px;
}

.cart-summary-section h2 {
  font-size: 24px;
  margin-bottom: 1.5rem;
  color: #333;
}

.summary-items {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 1rem 0;
  border-bottom: 1px solid #e0e0e0;
  gap: 1rem;
}

.summary-item-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
}

.summary-item-name {
  font-size: 16px;
  color: #333;
  font-weight: 700;
  line-height: 1.3;
  margin-bottom: 0.25rem;
}

.summary-item-details {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.summary-item-qty {
  font-size: 13px;
  color: #666;
  font-weight: 500;
}

.summary-item-unit-price {
  font-size: 13px;
  color: #666;
  font-weight: 500;
}

.summary-item-total {
  font-size: 18px;
  font-weight: 800;
  color: #42b983;
  white-space: nowrap;
}

.summary-divider {
  height: 2px;
  background: #e0e0e0;
  margin: 1.5rem 0;
}

.summary-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  font-size: 20px;
  font-weight: 700;
  color: #333;
}

.total-amount {
  color: #42b983;
  font-size: 28px;
  font-weight: 800;
}

.checkout-btn {
  width: 100%;
  padding: 14px;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s;
}

.checkout-btn:hover {
  background: #3aa876;
}

@media (max-width: 968px) {
  .cart-layout {
    grid-template-columns: 1fr;
  }
  
  .cart-summary-section {
    position: static;
  }
}
</style>