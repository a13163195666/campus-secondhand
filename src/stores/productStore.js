import { ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { initialProducts } from '../data/products'

const STORAGE_KEY = 'campus-secondhand:products'

function loadMarket() {
  try {
    const cached = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (Array.isArray(cached)) return { products: cached, orders: [] }
    if (Array.isArray(cached?.products) && Array.isArray(cached.orders)) return cached
  } catch {
    // 损坏或不可读取的缓存回退到演示数据。
  }
  return { products: initialProducts.map((product) => ({ ...product })), orders: [] }
}

export const useProductStore = defineStore('product', () => {
  const cached = loadMarket()
  const products = ref(cached.products)
  const orders = ref(cached.orders)
  let applyingTransaction = false

  function saveMarket(nextProducts, nextOrders) {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ products: nextProducts, orders: nextOrders }),
    )
  }

  watch(
    products,
    (value) => {
      if (applyingTransaction) return
      try {
        saveMarket(value, orders.value)
      } catch (error) {
        console.warn('[productStore] 保存到本地失败', error)
      }
    },
    { deep: true, flush: 'sync' },
  )

  function commitTransaction(nextProducts, nextOrders) {
    saveMarket(nextProducts, nextOrders)
    applyingTransaction = true
    try {
      products.value = nextProducts
      orders.value = nextOrders
    } finally {
      applyingTransaction = false
    }
  }

  function getProducts() {
    return products.value
  }

  function getAvailableProducts() {
    return products.value.filter((p) => p.status === 'available')
  }

  function getProductById(id) {
    return products.value.find((p) => p.id === Number(id))
  }

  function getProductsBySeller(sellerId) {
    return products.value.filter((p) => p.sellerId === Number(sellerId))
  }

  function addProduct(product) {
    const maxId = products.value.reduce((max, p) => Math.max(max, p.id), 0)
    const maxOrderedId = orders.value.reduce((max, order) => Math.max(max, order.productId), 0)
    const newProduct = {
      id: Math.max(maxId, maxOrderedId) + 1,
      status: 'available',
      createdAt: new Date().toISOString(),
      ...product,
    }
    products.value.push(newProduct)
    return newProduct
  }

  function updateProduct(id, changes) {
    const target = getProductById(id)
    if (!target) return null
    Object.assign(target, changes)
    return target
  }

  function removeProduct(id) {
    const index = products.value.findIndex((p) => p.id === Number(id))
    if (index === -1) return false
    products.value.splice(index, 1)
    return true
  }

  return {
    products,
    orders,
    commitTransaction,
    getProducts,
    getAvailableProducts,
    getProductById,
    getProductsBySeller,
    addProduct,
    updateProduct,
    removeProduct,
  }
})
