<script setup lang="ts">
import { ref } from 'vue'

interface CartItem {
  id: number
  quantity: number
  product: {
    id: number
    name: string
    price: number
  }
}

const props = defineProps<{
  show: boolean
  cartItems: CartItem[]
  cartTotal: number
}>()

const emit = defineEmits<{
  close: []
  confirm: [orderData: {
    customer_name: string
    address: string
    phone: string
    notes?: string
  }]
}>()

const orderForm = ref({
  customer_name: '',
  address: '',
  phone: '',
  notes: ''
})

const isSubmitting = ref(false)

const handleSubmit = async () => {
  if (!orderForm.value.customer_name || !orderForm.value.address || !orderForm.value.phone) {
    alert('Please fill in all required fields')
    return
  }

  isSubmitting.value = true
  try {
    emit('confirm', orderForm.value)
  } finally {
    isSubmitting.value = false
  }
}

const handleClose = () => {
  orderForm.value = {
    customer_name: '',
    address: '',
    phone: '',
    notes: ''
  }
  emit('close')
}
</script>

<template>
  <div v-if="show" class="modal-overlay" @click.self="handleClose">
    <div class="modal-content">
      <h2>Checkout</h2>
      
      <div class="order-summary">
        <h3>Order Summary</h3>
        <div v-for="item in cartItems" :key="item.id" class="summary-item">
          <span>{{ item.product.name }} x{{ item.quantity }}</span>
          <span>${{ (item.product.price * item.quantity).toFixed(2) }}</span>
        </div>
        <div class="summary-total">
          <strong>Total: ${{ cartTotal.toFixed(2) }}</strong>
        </div>
      </div>

      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label for="customer_name">Full Name *</label>
          <input
            id="customer_name"
            v-model="orderForm.customer_name"
            type="text"
            placeholder="Enter your full name"
            required
          />
        </div>

        <div class="form-group">
          <label for="address">Delivery Address *</label>
          <textarea
            id="address"
            v-model="orderForm.address"
            placeholder="Enter your full address"
            rows="3"
            required
          ></textarea>
        </div>

        <div class="form-group">
          <label for="phone">Phone Number *</label>
          <input
            id="phone"
            v-model="orderForm.phone"
            type="tel"
            placeholder="Enter your phone number"
            required
          />
        </div>

        <div class="form-group">
          <label for="notes">Additional Notes (Optional)</label>
          <textarea
            id="notes"
            v-model="orderForm.notes"
            placeholder="Any special instructions..."
            rows="2"
          ></textarea>
        </div>

        <div class="modal-actions">
          <button type="button" @click="handleClose" class="cancel-btn" :disabled="isSubmitting">
            Cancel
          </button>
          <button type="submit" class="confirm-btn" :disabled="isSubmitting">
            {{ isSubmitting ? 'Processing...' : 'Place Order' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  max-width: 500px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-content h2 {
  font-size: 24px;
  margin-bottom: 1.5rem;
  color: #333;
}

.order-summary {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
}

.order-summary h3 {
  font-size: 18px;
  margin-bottom: 1rem;
  color: #333;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #e0e0e0;
}

.summary-item:last-child {
  border-bottom: none;
}

.summary-total {
  display: flex;
  justify-content: space-between;
  padding: 1rem 0 0 0;
  margin-top: 0.5rem;
  border-top: 2px solid #333;
  font-size: 18px;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #333;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  font-family: inherit;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #42b983;
  box-shadow: 0 0 0 2px rgba(66, 185, 131, 0.1);
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
}

.cancel-btn,
.confirm-btn {
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.cancel-btn {
  background: #e0e0e0;
  color: #333;
}

.cancel-btn:hover:not(:disabled) {
  background: #d0d0d0;
}

.confirm-btn {
  background: #42b983;
  color: white;
}

.confirm-btn:hover:not(:disabled) {
  background: #3aa876;
}

.cancel-btn:disabled,
.confirm-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>