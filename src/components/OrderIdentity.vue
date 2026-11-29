<script setup>
import { useOrderStore } from '../stores/orderStore'

const orders = useOrderStore()
</script>

<template>
  <label class="identity">
    交易演示身份
    <select v-model.number="orders.userId">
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
