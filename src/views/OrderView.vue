<script setup>
import { computed, ref } from 'vue'
import OrderIdentity from '../components/OrderIdentity.vue'
import { useOrderStore } from '../stores/orderStore'

const orders = useOrderStore()
const feedback = ref(null)
const sections = computed(() => [
  { title: '我买到的', entries: orders.bought, isSeller: false },
  { title: '我卖出的', entries: orders.sold, isSeller: true },
])
const dateFormat = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'short', timeStyle: 'short' })

function complete(orderId) {
  const error = orders.completeOrder(orderId)
  feedback.value = { userId: orders.userId, error }
}
</script>

<template>
  <section class="orders">
    <h1>我的订单</h1>
    <p>本页仅用于模拟交易，不涉及真实付款。</p>
    <OrderIdentity />

    <p v-if="feedback?.userId === orders.userId" role="status" :class="{ error: feedback.error }">
      {{ feedback.error || '交易已确认完成。' }}
    </p>

    <section v-for="group in sections" :key="group.title">
      <h2>{{ group.title }}</h2>
      <p v-if="!group.entries.length">暂无订单。</p>
      <ul v-else>
        <li v-for="order in group.entries" :key="order.id">
          <h3>{{ order.titleSnapshot }}</h3>
          <p>
            ¥ {{ order.priceSnapshot.toFixed(2) }} ·
            {{ order.status === 'pending' ? '待完成' : '已完成' }}
          </p>
          <p>下单时间：{{ dateFormat.format(new Date(order.createdAt)) }}</p>
          <p v-if="order.completedAt">
            完成时间：{{ dateFormat.format(new Date(order.completedAt)) }}
          </p>
          <button
            v-if="group.isSeller && order.status === 'pending'"
            type="button"
            @click="complete(order.id)"
          >
            确认完成
          </button>
        </li>
      </ul>
    </section>
  </section>
</template>

<style scoped>
.orders {
  display: grid;
  gap: 12px;
}

ul {
  display: grid;
  gap: 8px;
  padding: 0;
  list-style: none;
}

li {
  padding: 12px 16px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  overflow-wrap: anywhere;
}

button {
  margin-top: 8px;
  padding: 6px 12px;
  border: 0;
  border-radius: 6px;
  background: #4f46e5;
  color: white;
  font: inherit;
  cursor: pointer;
}

.error {
  color: #b91c1c;
}
</style>
