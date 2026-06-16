<script setup>
import { reactive, ref } from 'vue'
import { activityTypes } from '../services/activityStore'
import { fileToBase64 } from '../utils/file'
import { nowLocalInputValue } from '../utils/date'

const emit = defineEmits(['create'])

const initialForm = () => ({
  type: activityTypes[0],
  location: '',
  area: '',
  organizer: '',
  meetupTime: nowLocalInputValue(),
  capacity: 6,
  feeType: 'AA制',
  feeNote: '',
  signupDeadline: nowLocalInputValue(),
  photo: '',
})

const form = reactive(initialForm())
const previewName = ref('')

async function onPhotoChange(event) {
  const file = event.target.files?.[0]
  form.photo = await fileToBase64(file)
  previewName.value = file?.name || ''
}

function submit() {
  emit('create', { ...form })
  Object.assign(form, initialForm())
  previewName.value = ''
}
</script>

<template>
  <form class="panel form-grid" @submit.prevent="submit">
    <div class="section-title">
      <h2>发布活动</h2>
      <span>localStorage 自动保存</span>
    </div>

    <label>
      活动类型
      <select v-model="form.type" required>
        <option v-for="type in activityTypes" :key="type" :value="type">{{ type }}</option>
      </select>
    </label>

    <label>
      活动地点
      <input v-model.trim="form.location" required placeholder="例如：徐汇 体育馆" />
    </label>

    <label>
      所在区域
      <input v-model.trim="form.area" required placeholder="例如：徐汇、浦东、朝阳" />
    </label>

    <label>
      发起人
      <input v-model.trim="form.organizer" required placeholder="昵称" />
    </label>

    <label>
      集合时间
      <input v-model="form.meetupTime" type="datetime-local" required />
    </label>

    <label>
      人数上限
      <input v-model.number="form.capacity" min="1" max="200" type="number" required />
    </label>

    <label>
      费用类型
      <select v-model="form.feeType" required>
        <option>AA制</option>
        <option>免费</option>
        <option>固定费用</option>
      </select>
    </label>

    <label>
      报名截止
      <input v-model="form.signupDeadline" type="datetime-local" required />
    </label>

    <label class="wide">
      费用说明
      <input v-model.trim="form.feeNote" required placeholder="例如：约 50 元/人，现场均摊" />
    </label>

    <label class="wide">
      活动照片
      <input accept="image/*" type="file" @change="onPhotoChange" />
      <small v-if="previewName">{{ previewName }}</small>
    </label>

    <button class="primary wide" type="submit">发布活动</button>
  </form>
</template>
