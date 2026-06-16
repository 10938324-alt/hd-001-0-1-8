<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import ShareCard from './ShareCard.vue'

const props = defineProps({
  activity: { type: Object, required: true },
  meta: { type: Object, required: true },
  visible: { type: Boolean, default: false },
})

const emit = defineEmits(['close'])

const shareCardRef = ref(null)
const copySuccess = ref(false)

const shareUrl = computed(() => {
  const baseUrl = window.location.origin + window.location.pathname
  return `${baseUrl}#/share/${props.activity.id}`
})

async function copyLink() {
  try {
    await navigator.clipboard.writeText(shareUrl.value)
    copySuccess.value = true
    setTimeout(() => {
      copySuccess.value = false
    }, 2000)
  } catch (err) {
    const textarea = document.createElement('textarea')
    textarea.value = shareUrl.value
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
    copySuccess.value = true
    setTimeout(() => {
      copySuccess.value = false
    }, 2000)
  }
}

function downloadCard() {
  if (shareCardRef.value) {
    shareCardRef.value.downloadCard()
  }
}

function closeModal() {
  emit('close')
}

function handleBackdropClick(e) {
  if (e.target === e.currentTarget) {
    closeModal()
  }
}

onMounted(() => {
  if (props.visible && shareCardRef.value) {
    setTimeout(() => {
      shareCardRef.value.generateCard()
    }, 100)
  }
})

watch(() => props.visible, (newVal) => {
  if (newVal && shareCardRef.value) {
    setTimeout(() => {
      shareCardRef.value.generateCard()
    }, 100)
  }
})
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="share-modal-backdrop" @click="handleBackdropClick">
      <div class="share-modal">
        <button class="share-modal-close" @click="closeModal" aria-label="关闭">
          ×
        </button>

        <div class="share-modal-header">
          <h3>分享活动</h3>
          <p>将活动分享给朋友，一起参加吧！</p>
        </div>

        <div class="share-modal-body">
          <div class="share-card-preview">
            <ShareCard
              v-if="visible"
              ref="shareCardRef"
              :activity="activity"
              :meta="meta"
            />
          </div>

          <div class="share-actions">
            <button class="share-action-btn primary" @click="copyLink">
              {{ copySuccess ? '✓ 已复制' : '复制活动链接' }}
            </button>
            <button class="share-action-btn secondary" @click="downloadCard">
              下载分享卡片
            </button>
          </div>

          <div class="share-url-box">
            <span class="share-url-label">活动链接：</span>
            <span class="share-url-text">{{ shareUrl }}</span>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.share-modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 20px;
}

.share-modal {
  position: relative;
  background: #ffffff;
  border-radius: 16px;
  max-width: 480px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(15, 23, 42, 0.3);
}

.share-modal-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #f3f4f6;
  border: none;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.share-modal-close:hover {
  background: #e5e7eb;
  color: #374151;
}

.share-modal-header {
  padding: 24px 24px 0;
  text-align: center;
}

.share-modal-header h3 {
  margin: 0;
  font-size: 22px;
  color: #1f2933;
}

.share-modal-header p {
  margin: 8px 0 0;
  color: #667085;
  font-size: 14px;
}

.share-modal-body {
  padding: 20px 24px 24px;
}

.share-card-preview {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}

.share-card-preview :deep(.share-canvas) {
  max-width: 280px;
}

.share-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
}

.share-action-btn {
  min-height: 44px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}

.share-action-btn.primary {
  background: #0f766e;
  color: #ffffff;
}

.share-action-btn.primary:hover {
  background: #0d6d66;
}

.share-action-btn.secondary {
  background: #f3f4f6;
  color: #374151;
}

.share-action-btn.secondary:hover {
  background: #e5e7eb;
}

.share-url-box {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px;
  font-size: 13px;
  word-break: break-all;
}

.share-url-label {
  color: #6b7280;
  margin-right: 8px;
}

.share-url-text {
  color: #374151;
  font-family: monospace;
}

@media (max-width: 520px) {
  .share-modal-backdrop {
    padding: 0;
  }

  .share-modal {
    max-width: 100%;
    max-height: 100vh;
    border-radius: 0;
  }

  .share-actions {
    grid-template-columns: 1fr;
  }
}
</style>
