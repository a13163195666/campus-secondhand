<script setup>
import { reactive, ref } from 'vue'
import { acceptedImageTypes, isSupportedImage, readImage } from '../utils/localImage'
import { categories } from '../data/products'

const props = defineProps({
  product: { type: Object, default: null },
  error: { type: String, default: '' },
})
const emit = defineEmits(['save'])

// 编辑时复制字段：只有点“保存修改”才会动到 store 里的原商品。
const form = reactive({
  title: props.product?.title ?? '',
  price: String(props.product?.price ?? ''),
  category: props.product?.category ?? '',
  condition: props.product?.condition ?? '九成新',
  description: props.product?.description ?? '',
})
const image = ref(props.product?.image ?? '')
const imageError = ref('')
const readingImage = ref(false)
let imageSelection = 0

async function selectImage(event) {
  const selection = ++imageSelection
  const file = event.target.files[0]
  image.value = ''
  imageError.value = ''
  readingImage.value = false
  if (!file) return
  if (!isSupportedImage(file)) {
    imageError.value = '请选择 JPG、PNG 或 WebP 图片。'
    return
  }
  readingImage.value = true
  try {
    const result = await readImage(file)
    if (selection === imageSelection) image.value = result
  } catch {
    if (selection === imageSelection) imageError.value = '读取图片失败，请重新选择。'
  } finally {
    if (selection === imageSelection) readingImage.value = false
  }
}

function clearImage(event) {
  event.currentTarget.form.elements.namedItem('product-image').value = ''
  imageSelection++
  image.value = ''
  imageError.value = ''
  readingImage.value = false
}

const errors = reactive({ title: '', price: '', category: '' })

function submit() {
  if (readingImage.value || imageError.value) return
  const title = form.title.trim()
  const rawPrice = form.price.trim()
  const price = Number(rawPrice)
  errors.title = title ? '' : '请输入商品名称'
  errors.category = categories.includes(form.category) ? '' : '请选择分类'
  errors.price =
    /^\d+(?:\.\d{1,2})?$/.test(rawPrice) && Number.isFinite(price) && price > 0
      ? ''
      : '请输入大于 0 的金额，最多保留两位小数'
  if (errors.title || errors.category || errors.price) return

  emit('save', {
    title,
    image: image.value,
    price,
    category: form.category,
    condition: form.condition,
    description: form.description.trim() || '卖家暂未填写描述',
  })
}
</script>

<template>
  <form class="form sky-panel" @submit.prevent="submit">
    <label class="field">
      <span>商品名称 *</span>
      <input v-model="form.title" type="text" placeholder="如：二手高等数学教材" />
      <em v-if="errors.title" class="error">{{ errors.title }}</em>
    </label>

    <label class="field">
      <span>价格（元）*</span>
      <input v-model="form.price" type="text" inputmode="decimal" placeholder="如：25" />
      <em v-if="errors.price" class="error">{{ errors.price }}</em>
    </label>

    <label class="field">
      <span>分类 *</span>
      <select v-model="form.category">
        <option value="">请选择</option>
        <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
      </select>
      <em v-if="errors.category" class="error">{{ errors.category }}</em>
    </label>

    <label class="field">
      <span>成色</span>
      <select v-model="form.condition">
        <option>全新</option>
        <option>九五新</option>
        <option>九成新</option>
        <option>八成新</option>
        <option>七成新</option>
      </select>
    </label>

    <label class="field">
      <span>商品描述</span>
      <textarea v-model="form.description" rows="4" placeholder="简单描述商品情况"></textarea>
    </label>

    <label class="field">
      <span>商品图片（选填，JPG、PNG 或 WebP）</span>
      <input name="product-image" type="file" :accept="acceptedImageTypes" @change="selectImage" />
    </label>
    <img v-if="image" :src="image" alt="商品图片预览" class="preview" />
    <p v-if="imageError" class="error" role="alert">{{ imageError }}</p>
    <button
      v-if="image || imageError || readingImage"
      type="button"
      class="btn"
      @click="clearImage"
    >
      移除图片
    </button>
    <p v-if="error" role="alert" class="error">{{ error }}</p>
    <button type="submit" class="btn" :disabled="readingImage">
      {{ product ? '保存修改' : '发布' }}
    </button>
  </form>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 14px;
}
.field input,
.field select,
.field textarea {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  font-family: inherit;
}
.preview {
  max-width: 100%;
  max-height: 200px;
  object-fit: contain;
}
.error {
  color: #dc2626;
  font-size: 12px;
  font-style: normal;
}
.btn {
  padding: 10px;
  background: #4f46e5;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 15px;
  cursor: pointer;
}
.btn:hover {
  background: #4338ca;
}
</style>
