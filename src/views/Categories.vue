<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api/axios'

interface Category {
  id: number
  name: string
  description?: string
  slug: string
}

const router = useRouter()
const categories = ref<Category[]>([])
const loading = ref(true)
const error = ref('')

const fetchCategories = async () => {
  try {
    const response = await api.get('/categories')
    categories.value = response.data || []
  } catch (err) {
    error.value = 'Failed to load categories'
    console.error('Error fetching categories:', err)
  } finally {
    loading.value = false
  }
}

const handleCategoryClick = (category: Category) => {
  router.push(`/products?category=${category.id}`)
}

onMounted(() => {
  fetchCategories()
})
</script>

<template>
  <div class="categories-page">
    <div class="container">
      <h1>Categories</h1>
      
      <div v-if="loading" class="loading">
        <p>Loading categories...</p>
      </div>
      <div v-else-if="error" class="error">
        <p>{{ error }}</p>
        <button @click="fetchCategories">Retry</button>
      </div>
      <div v-else-if="categories.length === 0" class="no-categories">
        <p>No categories available</p>
      </div>
      <div v-else class="categories-grid">
        <div 
          v-for="category in categories" 
          :key="category.id" 
          class="category-card"
          @click="handleCategoryClick(category)"
        >
          <h3>{{ category.name }}</h3>
          <p v-if="category.description">{{ category.description }}</p>
          <button class="view-products-btn">View Products</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.categories-page {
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

.loading, .error, .no-categories {
  text-align: center;
  padding: 40px;
  color: #666;
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
}

.category-card {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s, box-shadow 0.3s;
}

.category-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.category-card h3 {
  font-size: 24px;
  margin: 0 0 1rem 0;
  color: #333;
}

.category-card p {
  color: #666;
  margin: 0 0 1rem 0;
}

.category-card {
  cursor: pointer;
}

.view-products-btn {
  width: 100%;
  padding: 10px;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s;
}

.view-products-btn:hover {
  background: #3aa876;
}
</style>
