import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useAccountStore } from './accountStore'
import { useProductStore } from './productStore'

export const useOrderStore = defineStore('order', () => {
  const market = useProductStore()
  const account = useAccountStore()
  const demoUserId = ref(101)
  const userId = computed(() => account.current?.id ?? demoUserId.value)
  const bought = computed(() => market.orders.filter((order) => order.buyerId === userId.value))
  const sold = computed(() => market.orders.filter((order) => order.sellerId === userId.value))

  function purchaseError(product) {
    if (!product) return '商品不存在。'
    if (product.sellerId === userId.value) return '不能购买自己发布的商品。'
    if (product.status === 'offline') return '商品已下架。'
    if (
      product.status !== 'available' ||
      market.orders.some((order) => order.productId === product.id)
    ) {
      return '该商品已进入交易，无法再次下单。'
    }
    return ''
  }

  function placeOrder(productId) {
    const product = market.getProductById(productId)
    const error = purchaseError(product)
    if (error) return error

    const order = {
      id: Math.max(0, ...market.orders.map(({ id }) => id)) + 1,
      productId: product.id,
      buyerId: userId.value,
      sellerId: product.sellerId,
      titleSnapshot: product.title,
      priceSnapshot: product.price,
      status: 'pending',
      createdAt: new Date().toISOString(),
      completedAt: null,
    }
    const products = market.products.map((entry) =>
      entry.id === product.id ? { ...entry, status: 'sold' } : entry,
    )
    try {
      market.commitTransaction(products, [order, ...market.orders])
    } catch {
      return '订单保存失败，请重试。'
    }
    return ''
  }

  function completeOrder(orderId) {
    const order = market.orders.find(({ id }) => id === orderId)
    if (!order || order.sellerId !== userId.value) return '只有卖家可以确认完成。'
    if (order.status !== 'pending') return '该订单已完成。'

    const completed = { ...order, status: 'completed', completedAt: new Date().toISOString() }
    try {
      market.commitTransaction(
        market.products,
        market.orders.map((entry) => (entry.id === orderId ? completed : entry)),
      )
    } catch {
      return '订单状态保存失败，请重试。'
    }
    return ''
  }

  return { userId, demoUserId, bought, sold, purchaseError, placeOrder, completeOrder }
})
