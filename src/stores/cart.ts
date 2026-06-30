import { ref, computed } from 'vue'
import cartService from '../api/cart'

const cartCount = ref(0)
const cartItems = ref<any[]>([])

export function useCartStore() {
  const loadCart = async () => {
    try {
      const items = await cartService.getCart()
      cartItems.value = items
      cartCount.value = items.reduce((count, item) => count + item.quantity, 0)
    } catch (err) {
      console.error('Error loading cart:', err)
    }
  }

  const addToCart = async (productId: number, quantity: number = 1) => {
    try {
      await cartService.addToCart(productId, quantity)
      await loadCart() // Refresh cart count
      return true
    } catch (err) {
      console.error('Error adding to cart:', err)
      return false
    }
  }

  const removeFromCart = async (itemId: number) => {
    try {
      await cartService.removeFromCart(itemId)
      await loadCart() // Refresh cart count
    } catch (err) {
      console.error('Error removing from cart:', err)
    }
  }

  const updateQuantity = async (itemId: number, quantity: number) => {
    try {
      await cartService.updateQuantity(itemId, quantity)
      await loadCart() // Refresh cart count
    } catch (err) {
      console.error('Error updating cart:', err)
    }
  }

  const clearCart = () => {
    cartItems.value = []
    cartCount.value = 0
  }

  return {
    cartCount: computed(() => cartCount.value),
    cartItems: computed(() => cartItems.value),
    loadCart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart
  }
}