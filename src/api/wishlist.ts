import api from './axios'

interface WishlistResponse {
  wishlist: any[]
}

const wishlistService = {
  getWishlist: async (): Promise<WishlistResponse> => {
    const response = await api.get('/wishlist')
    return response.data
  },

  addToWishlist: async (productId: number): Promise<any> => {
    const response = await api.post('/wishlist', { product_id: productId })
    return response.data
  },

  removeFromWishlist: async (productId: number): Promise<void> => {
    await api.delete(`/wishlist/${productId}`)
  },

  isInWishlist: async (productId: number): Promise<boolean> => {
    try {
      const response = await api.get('/wishlist')
      const wishlist = response.data.wishlist || response.data
      return wishlist.some((item: any) => item.product_id === productId || item.id === productId)
    } catch {
      return false
    }
  }
}

export default wishlistService