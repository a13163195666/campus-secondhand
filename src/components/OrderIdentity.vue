<script setup>
import { useOrderStore } from '../stores/orderStore'

import { useAccountStore } from '../stores/accountStore'

const account = useAccountStore()
const orders = useOrderStore()
</script>

<template>
  <label v-if="!account.current" class="identity">
    交易演示身份
    <select v-model.number="orders.demoUserId">
      <option :value="101">用户 101</option>
      <option :value="102">用户 102</option>
    </select>
  </label>
</template>

<style scoped>
.identity {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 0;
}

select {
  padding: 5px 8px;
  font: inherit;
}
</style>
