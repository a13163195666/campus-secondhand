import { ref } from 'vue'
import { defineStore } from 'pinia'
import { useAccountStore } from './accountStore'
import { categories, initialProducts } from '../data/products'

const STORAGE_KEY = 'campus-secondhand:products'
const statuses = ['available', 'offline', 'sold']

function isProduct(p) {
  return (
    p &&
    Number.isSafeInteger(p.id) &&
    p.id > 0 &&
    Number.isSafeInteger(p.sellerId) &&
    typeof p.title === 'string' &&
    p.title.trim() &&
    Number.isFinite(p.price) &&
    p.price > 0 &&
    categories.includes(p.category) &&
    ['condition', 'description', 'image', 'createdAt'].every((key) => typeof p[key] === 'string') &&
    statuses.includes(p.status)
  )
}

function isOrder(order) {
  return (
    order &&
    ['id', 'productId', 'buyerId', 'sellerId'].every(
      (key) => Number.isSafeInteger(order[key]) && order[key] > 0,
    ) &&
    typeof order.titleSnapshot === 'string' &&
    Number.isFinite(order.priceSnapshot) &&
    order.priceSnapshot > 0 &&
    isDateString(order.createdAt) &&
    ((order.status === 'pending' && order.completedAt === null) ||
      (order.status === 'completed' && isDateString(order.completedAt)))
  )
}

function isDateString(value) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

function loadMarket() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw !== null) {
      const cached = JSON.parse(raw)
      const saved = Array.isArray(cached) ? cached : cached?.products
      // 空数组是合法结果：用户删除过的商品不能在刷新后重新出现。
      if (
        Array.isArray(saved) &&
        saved.every(isProduct) &&
        new Set(saved.map((p) => p.id)).size === saved.length
      ) {
        const orders = Array.isArray(cached?.orders)
          ? cached.orders
          : saved
              .filter(
                (product) => product.status === 'sold' && Number.isSafeInteger(product.buyerId),
              )
              .map((product, index) => ({
                id: index + 1,
                productId: product.id,
                buyerId: product.buyerId,
                sellerId: product.sellerId,
                titleSnapshot: product.title,
                priceSnapshot: product.price,
                status: 'pending',
                createdAt: product.createdAt,
                completedAt: null,
              }))
        return { products: saved, orders: orders.filter(isOrder) }
      }
    }
  } catch {
    // 缓存无法读取或解析时，仍然允许打开页面。
  }
  return { products: initialProducts.map((p) => ({ ...p })), orders: [] }
}

export const useProductStore = defineStore('product', () => {
  const account = useAccountStore()
  const cached = loadMarket()
  const products = ref(cached.products)
  const orders = ref(cached.orders)

  // 先写本地，再更新页面。setItem 失败会抛出异常，由页面提示并保留输入。
  function commitTransaction(nextProducts, nextOrders = orders.value) {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ products: nextProducts, orders: nextOrders }),
    )
    products.value = nextProducts
    orders.value = nextOrders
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

  function addProduct(fields) {
    const maxOrderedId = orders.value.reduce((max, order) => Math.max(max, order.productId), 0)
    const maxId = products.value.reduce((max, p) => Math.max(max, p.id), maxOrderedId)
    const product = {
      ...fields,
      sellerId: account.userId,
      id: Math.max(Date.now(), maxId + 1),
      status: 'available',
      createdAt: new Date().toISOString(),
    }
    if (!isProduct(product)) throw new Error('请检查商品信息。')
    commitTransaction([...products.value, product])
    return product
  }

  function updateProduct(id, changes) {
    const product = getProductById(id)
    if (!product) return null
    if (product.status === 'sold') throw new Error('已售商品不能修改或重新上架。')

    if (product.sellerId !== account.userId) throw new Error('只能修改自己发布的商品。')
    if (changes.status === 'sold') throw new Error('请通过订单流程完成交易。')

    const updated = {
      ...product,
      ...changes,
      id: product.id,
      sellerId: product.sellerId,
      createdAt: product.createdAt,
    }
    if (!isProduct(updated)) throw new Error('请检查商品信息。')
    commitTransaction(products.value.map((p) => (p.id === product.id ? updated : p)))
    return updated
  }

  function removeProduct(id) {
    const product = getProductById(id)
    if (!product) return false
    if (product.sellerId !== account.userId) throw new Error('只能删除自己发布的商品。')
    commitTransaction(products.value.filter((p) => p.id !== product.id))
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
