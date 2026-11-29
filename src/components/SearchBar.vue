<script setup>
// 搜索框组件（M2 负责维护）：只负责输入关键词，筛选交给首页处理
defineProps({
  modelValue: {
    type: String,
    default: '',
  },
})
defineEmits(['update:modelValue'])
</script>

<template>
  <label class="search">
    <span class="sr-only">搜索商品名称</span>
    <input
      :value="modelValue"
      type="text"
      placeholder="搜索商品名称，如：教材"
      class="input"
      @input="$emit('update:modelValue', $event.target.value)"
    />
  </label>
</template>

<style scoped>
.search {
  display: flex;
  flex: 1;
  min-width: min(100%, 200px);
}
.input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}
</style>
