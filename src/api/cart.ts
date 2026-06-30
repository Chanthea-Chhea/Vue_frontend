import api from './axios'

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

const cartService = {
  getCart: async (): Promise<CartItem[]> => {
    const response = await api.get('/cart')
    return response.data || []
  },

  addToCart: async (productId: number, quantity: number = 1): Promise<CartItem> => {
    const response = await api.post('/cart', { product_id: productId, quantity })
    return response.data
  },

  updateQuantity: async (itemId: number, quantity: number): Promise<CartItem> => {
    const response = await api.put(`/cart/${itemId}`, { quantity })
    return response.data
  },

  removeFromCart: async (itemId: number): Promise<void> => {
    await api.delete(`/cart/${itemId}`)
  },

  getCartTotal: async (): Promise<number> => {
    const items = await cartService.getCart()
    return items.reduce((total: number, item: CartItem) => {
      const price = item.product ? item.product.price : 0
      return total + (price * item.quantity)
    }, 0)
  },

  getCartCount: async (): Promise<number> => {
    const items = await cartService.getCart()
    return items.reduce((count: number, item: CartItem) => count + item.quantity, 0)
  }
}

export default cartService