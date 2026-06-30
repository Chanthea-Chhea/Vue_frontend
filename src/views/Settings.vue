<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import authService from '../api/auth'
import api from '../api/axios'

const router = useRouter()
const user = computed(() => authService.getUser())
const isAuthenticated = computed(() => authService.isAuthenticated())

const form = ref({
  name: '',
  email: '',
  current_password: '',
  new_password: '',
  new_password_confirmation: ''
})

const loading = ref(false)
const error = ref('')
const success = ref('')

const loadProfile = async () => {
  if (!isAuthenticated.value) return
  
  try {
    const response = await api.get('/profile')
    form.value.name = response.data.name
    form.value.email = response.data.email
  } catch (err) {
    console.error('Error loading profile:', err)
  }
}

const updateProfile = async () => {
  loading.value = true
  error.value = ''
  success.value = ''
  
  try {
    await api.put('/profile', {
      name: form.value.name,
      email: form.value.email
    })
    
    // Update local storage
    const updatedUser = { ...user.value, name: form.value.name, email: form.value.email }
    localStorage.setItem('user', JSON.stringify(updatedUser))
    
    success.value = 'Profile updated successfully'
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to update profile'
  } finally {
    loading.value = false
  }
}

const changePassword = async () => {
  if (form.value.new_password !== form.value.new_password_confirmation) {
    error.value = 'New passwords do not match'
    return
  }
  
  loading.value = true
  error.value = ''
  success.value = ''
  
  try {
    await api.put('/password', {
      current_password: form.value.current_password,
      new_password: form.value.new_password,
      new_password_confirmation: form.value.new_password_confirmation
    })
    
    success.value = 'Password changed successfully'
    form.value.current_password = ''
    form.value.new_password = ''
    form.value.new_password_confirmation = ''
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to change password'
  } finally {
    loading.value = false
  }
}

const handleLogout = async () => {
  await authService.logout()
  router.push('/login')
}

onMounted(() => {
  loadProfile()
})
</script>

<template>
  <div class="settings-page">
    <div class="container">
      <h1>⚙️ Settings</h1>
      
      <div v-if="!isAuthenticated" class="auth-required">
        <p>Please <router-link to="/login">login</router-link> to access settings</p>
      </div>
      
      <div v-else>
        <div class="settings-card">
          <h2>Profile Information</h2>
          
          <div v-if="error" class="error">{{ error }}</div>
          <div v-if="success" class="success">{{ success }}</div>
          
          <form @submit.prevent="updateProfile">
            <div class="form-group">
              <label>Name</label>
              <input v-model="form.name" type="text" required />
            </div>
            <div class="form-group">
              <label>Email</label>
              <input v-model="form.email" type="email" required />
            </div>
            <button type="submit" :disabled="loading" class="submit-btn">
              {{ loading ? 'Updating...' : 'Update Profile' }}
            </button>
          </form>
        </div>
        
        <div class="settings-card">
          <h2>Change Password</h2>
          
          <form @submit.prevent="changePassword">
            <div class="form-group">
              <label>Current Password</label>
              <input v-model="form.current_password" type="password" required />
            </div>
            <div class="form-group">
              <label>New Password</label>
              <input v-model="form.new_password" type="password" required />
            </div>
            <div class="form-group">
              <label>Confirm New Password</label>
              <input v-model="form.new_password_confirmation" type="password" required />
            </div>
            <button type="submit" :disabled="loading" class="submit-btn">
              {{ loading ? 'Changing...' : 'Change Password' }}
            </button>
          </form>
        </div>
        
        <div class="settings-card danger">
          <h2>Danger Zone</h2>
          <button @click="handleLogout" class="logout-btn">Logout</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.settings-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 2rem;
}

.container {
  max-width: 800px;
  margin: 0 auto;
}

h1 {
  font-size: 36px;
  margin-bottom: 2rem;
  color: #333;
}

.auth-required {
  text-align: center;
  padding: 40px;
  color: #666;
}

.auth-required a {
  color: #42b983;
  text-decoration: none;
  font-weight: 600;
}

.settings-card {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.settings-card h2 {
  font-size: 24px;
  margin: 0 0 1.5rem 0;
  color: #333;
}

.settings-card.danger h2 {
  color: #e74c3c;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #333;
}

.form-group input {
  width: 100%;
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.3s;
}

.form-group input:focus {
  outline: none;
  border-color: #42b983;
}

.error {
  color: #e74c3c;
  padding: 10px;
  background: #fee;
  border-radius: 4px;
  margin-bottom: 1rem;
}

.success {
  color: #42b983;
  padding: 10px;
  background: #efe;
  border-radius: 4px;
  margin-bottom: 1rem;
}

.submit-btn {
  padding: 12px 24px;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s;
}

.submit-btn:hover:not(:disabled) {
  background: #3aa876;
}

.submit-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.logout-btn {
  padding: 12px 24px;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s;
}

.logout-btn:hover {
  background: #c0392b;
}
</style>
