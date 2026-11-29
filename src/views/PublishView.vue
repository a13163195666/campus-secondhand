<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProductForm from '../components/ProductForm.vue'
import { useAccountStore } from '../stores/accountStore'
import { useProductStore } from '../stores/productStore'

const route = useRoute()
const router = useRouter()
const store = useProductStore()
const account = useAccountStore()
const error = ref('')

// 复用已有 /publish 路由。带 edit 参数时，表单进入编辑模式。
const editId = computed(() => route.params.id ?? route.query.edit)
const editing = computed(() => editId.value !== undefined)
const product = computed(() => store.getProductById(editId.value))
const canEdit = computed(
  () => product.value?.sellerId === account.userId && product.value.status !== 'sold',
)
watch([() => route.fullPath, () => account.userId], () => {
  error.value = ''
})

function save(fields) {
  error.value = ''
  try {
    if (editing.value) {
      if (!canEdit.value || !store.updateProduct(product.value.id, fields)) {
        error.value = '该商品无法编辑。'
        return
      }
    } else {
      const created = store.addProduct(fields)
      router.push({ name: 'product-detail', params: { id: created.id } })
      return
    }
  } catch {
    error.value = '保存失败，请检查浏览器的本地存储后重试。你填写的内容已保留。'
    return
  }
  router.push('/profile')
}
</script>

<template>
  <section class="wrap">
    <h1>{{ editing ? '编辑商品' : '发布商品' }}</h1>
    <ProductForm
      v-if="!editing || canEdit"
      :key="`${route.fullPath}:${account.userId}`"
      :product="editing ? product : null"
      :error="error"
      @save="save"
    />
    <div v-else>
      <p>该商品不存在、已售出或属于其他卖家，无法编辑。</p>
      <RouterLink to="/profile">返回个人中心</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.wrap {
  max-width: 520px;
}
</style>
