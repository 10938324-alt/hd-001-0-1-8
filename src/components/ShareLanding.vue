<script setup>
import { ref, computed, onMounted, reactive } from 'vue'
import { useBoard } from '../composables/useBoard'
import { formatDateTime } from '../utils/date'

const props = defineProps({
  activityId: { type: String, required: true },
})

const emit = defineEmits(['goHome', 'browseMore'])

const { state, getActivityMeta, addRegistration, getReviews, registrationsByActivity } = useBoard()

const joinForm = reactive({
  name: '',
  contact: '',
  note: '',
})

const submitMessage = ref('')
const submitSuccess = ref(false)

const activity = computed(() => {
  return state.activities.find((a) => a.id === props.activityId) || null
})

const meta = computed(() => {
  if (!activity.value) return null
  return getActivityMeta(activity.value)
})

const canJoin = computed(() => {
  if (!activity.value || !meta.value) return false
  return activity.value.status === '招募中' && !meta.value.isFull && !meta.value.isEnded && !meta.value.isDeadlinePast
})

const isUnavailable = computed(() => {
  if (!activity.value || !meta.value) return true
  return meta.value.isEnded || meta.value.isFull || activity.value.status === '已满员' || meta.value.isDeadlinePast
})

const unavailableReason = computed(() => {
  if (!activity.value || !meta.value) return '活动不存在'
  if (meta.value.isEnded) return '活动已结束'
  if (meta.value.isFull || activity.value.status === '已满员') return '活动已满员'
  if (meta.value.isDeadlinePast) return '报名已截止'
  return ''
})

const otherActivities = computed(() => {
  return state.activities
    .filter((a) => {
      if (a.id === props.activityId) return false
      const m = getActivityMeta(a)
      return !m.isEnded && !m.isFull && a.status === '招募中' && !m.isDeadlinePast
    })
    .slice(0, 3)
})

const reviews = computed(() => {
  if (!activity.value) return []
  return getReviews(activity.value.id).slice(0, 3)
})

const registrations = computed(() => {
  if (!activity.value) return []
  return registrationsByActivity.value[activity.value.id] || []
})

function submitJoin() {
  if (!activity.value) return
  const result = addRegistration(activity.value.id, { ...joinForm })
  submitMessage.value = result.message
  submitSuccess.value = result.ok
  if (result.ok) {
    joinForm.name = ''
    joinForm.contact = ''
    joinForm.note = ''
  }
  setTimeout(() => {
    submitMessage.value = ''
  }, 3000)
}

function goHome() {
  emit('goHome')
}

function browseMore() {
  emit('browseMore')
}

onMounted(() => {
  if (activity.value && activity.value.photo) {
  }
})
</script>

<template>
  <div class="share-landing">
    <div class="landing-header">
      <button class="back-btn" @click="goHome">
        ← 返回首页
      </button>
      <h1>兴趣约局信息板</h1>
    </div>

    <div v-if="!activity" class="not-found panel">
      <div class="not-found-icon">😕</div>
      <h2>活动不存在</h2>
      <p>这个活动可能已被删除，或者链接不正确。</p>
      <button class="primary" @click="goHome">浏览其他活动</button>
    </div>

    <template v-else>
      <div class="activity-hero">
        <div v-if="activity.photo" class="hero-photo">
          <img :src="activity.photo" :alt="activity.title" />
        </div>
        <div v-else class="hero-placeholder">
          <span class="hero-type">{{ activity.type }}</span>
        </div>

        <div class="hero-info">
          <span class="tag">{{ activity.type }}</span>
          <h2>{{ activity.title }}</h2>
          <div class="hero-meta">
            <span>📍 {{ activity.location }}</span>
            <span>🕐 {{ formatDateTime(activity.meetupTime) }}</span>
          </div>
        </div>
      </div>

      <div v-if="isUnavailable" class="status-banner unavailable">
        <div class="banner-icon">
          {{ meta?.isEnded ? '🏁' : meta?.isFull || activity.status === '已满员' ? '👥' : '⏰' }}
        </div>
        <div class="banner-content">
          <h3>{{ unavailableReason }}</h3>
          <p>别担心，还有更多精彩活动等你参加！</p>
        </div>
      </div>

      <div class="landing-content">
        <div class="info-section panel">
          <h3>活动信息</h3>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">活动地点</span>
              <span class="info-value">{{ activity.location }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">活动时间</span>
              <span class="info-value">{{ formatDateTime(activity.meetupTime) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">报名截止</span>
              <span class="info-value">{{ formatDateTime(activity.signupDeadline) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">发起人</span>
              <span class="info-value">{{ activity.organizer }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">费用说明</span>
              <span class="info-value">{{ activity.feeType }} · {{ activity.feeNote }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">报名人数</span>
              <span class="info-value">{{ meta?.joined }}/{{ activity.capacity }} 人</span>
            </div>
          </div>

          <div class="progress-wrap">
            <div class="progress-info">
              <span>报名进度</span>
              <span>{{ meta?.progress }}%</span>
            </div>
            <div class="progress-bar">
              <i :style="{ width: `${meta?.progress}%` }"></i>
            </div>
          </div>
        </div>

        <div v-if="canJoin" class="join-section panel">
          <h3>立即报名</h3>
          <form class="join-form" @submit.prevent="submitJoin">
            <label>
              姓名/昵称
              <input v-model.trim="joinForm.name" required placeholder="请输入您的姓名或昵称" />
            </label>
            <label>
              联系方式
              <input v-model.trim="joinForm.contact" required placeholder="手机号或微信" />
            </label>
            <label>
              备注（可选）
              <textarea v-model.trim="joinForm.note" placeholder="有什么想告诉发起人..."></textarea>
            </label>
            <button class="primary submit-btn" type="submit">
              确认报名
            </button>
            <p v-if="submitMessage" :class="['submit-message', submitSuccess ? 'success' : 'error']">
              {{ submitMessage }}
            </p>
          </form>
        </div>

        <div v-if="isUnavailable" class="unavailable-cta panel">
          <h3>看看其他活动</h3>
          <p>这个活动暂时无法报名，以下活动正在招募中：</p>
          <div v-if="otherActivities.length" class="other-activities">
            <article v-for="act in otherActivities" :key="act.id" class="other-activity-card">
              <span class="tag small">{{ act.type }}</span>
              <h4>{{ act.title }}</h4>
              <p>{{ act.location }} · {{ formatDateTime(act.meetupTime) }}</p>
              <button class="ghost small-btn" @click="browseMore">
                查看详情
              </button>
            </article>
          </div>
          <p v-else class="empty">暂无其他招募中的活动</p>
          <button class="primary full-width" @click="browseMore">
            浏览全部活动
          </button>
        </div>

        <div v-if="reviews.length" class="reviews-section panel">
          <h3>活动评价</h3>
          <div class="review-list">
            <div v-for="review in reviews" :key="review.id" class="review-item">
              <div class="review-rating">
                <span>活动 {{ review.activityRating }} 星</span>
                <span>发起人 {{ review.organizerRating }} 星</span>
              </div>
              <p>{{ review.content }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="landing-footer">
        <p>兴趣约局信息板 · 发现同城有趣的活动</p>
        <button class="ghost" @click="goHome">
          打开 App 查看更多
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.share-landing {
  min-height: 100vh;
  background: #f5f7f8;
}

.landing-header {
  background: linear-gradient(135deg, #0f766e, #134e4a);
  color: #ffffff;
  padding: 16px 20px;
  position: sticky;
  top: 0;
  z-index: 10;
}

.back-btn {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  border: none;
  border-radius: 8px;
  padding: 8px 14px;
  font-size: 14px;
  cursor: pointer;
  margin-bottom: 12px;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.landing-header h1 {
  margin: 0;
  font-size: 20px;
}

.activity-hero {
  position: relative;
}

.hero-photo {
  width: 100%;
  height: 220px;
  overflow: hidden;
}

.hero-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-placeholder {
  width: 100%;
  height: 220px;
  background: linear-gradient(135deg, #dff7f2, #99f6e4);
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-type {
  font-size: 48px;
  color: #0f766e;
  font-weight: bold;
}

.hero-info {
  background: #ffffff;
  margin: -40px 16px 0;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.1);
  position: relative;
}

.tag {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  border-radius: 999px;
  padding: 0 12px;
  font-size: 13px;
  background: #dff7f2;
  color: #0f766e;
  font-weight: 600;
}

.tag.small {
  min-height: 22px;
  padding: 0 8px;
  font-size: 12px;
}

.hero-info h2 {
  margin: 12px 0;
  font-size: 22px;
  color: #1f2933;
}

.hero-meta {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: #667085;
  font-size: 14px;
}

.status-banner {
  margin: 16px;
  padding: 16px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 14px;
}

.status-banner.unavailable {
  background: #fff7ed;
  border: 1px solid #fed7aa;
}

.banner-icon {
  font-size: 36px;
  flex-shrink: 0;
}

.banner-content h3 {
  margin: 0 0 4px;
  color: #9a3412;
  font-size: 18px;
}

.banner-content p {
  margin: 0;
  color: #c2410c;
  font-size: 14px;
}

.landing-content {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.panel {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
}

.info-section h3,
.join-section h3,
.reviews-section h3,
.unavailable-cta h3 {
  margin: 0 0 16px;
  font-size: 18px;
  color: #1f2933;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 13px;
  color: #667085;
}

.info-value {
  font-size: 15px;
  color: #1f2933;
  font-weight: 500;
}

.progress-wrap {
  margin-top: 18px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
  color: #344054;
}

.progress-bar {
  height: 10px;
  border-radius: 999px;
  background: #e5e7eb;
  overflow: hidden;
}

.progress-bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #22a06b;
}

.join-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.join-form label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 14px;
  color: #344054;
}

.join-form input,
.join-form textarea {
  width: 100%;
  min-height: 44px;
  border: 1px solid #cbd5df;
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 15px;
  background: #ffffff;
}

.join-form textarea {
  min-height: 80px;
  resize: vertical;
}

.submit-btn {
  min-height: 48px;
  font-size: 16px;
  font-weight: 600;
}

.submit-message {
  margin: 0;
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 14px;
  text-align: center;
}

.submit-message.success {
  background: #dcfce7;
  color: #166534;
}

.submit-message.error {
  background: #fee2e2;
  color: #991b1b;
}

.unavailable-cta p {
  margin: 0 0 14px;
  color: #667085;
  font-size: 14px;
}

.other-activities {
  display: grid;
  gap: 12px;
  margin-bottom: 16px;
}

.other-activity-card {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 14px;
}

.other-activity-card h4 {
  margin: 8px 0 6px;
  font-size: 16px;
  color: #1f2933;
}

.other-activity-card p {
  margin: 0 0 10px;
  font-size: 13px;
  color: #667085;
}

.small-btn {
  padding: 6px 12px;
  font-size: 13px;
  min-height: 32px;
  border-radius: 6px;
}

.full-width {
  width: 100%;
  min-height: 46px;
  font-size: 15px;
  font-weight: 600;
}

.empty {
  color: #667085;
  font-size: 14px;
  text-align: center;
  padding: 20px 0;
}

.review-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.review-item {
  padding-bottom: 14px;
  border-bottom: 1px solid #f3f4f6;
}

.review-item:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.review-rating {
  display: flex;
  gap: 14px;
  margin-bottom: 8px;
  font-size: 13px;
  color: #f59e0b;
  font-weight: 600;
}

.review-item p {
  margin: 0;
  color: #374151;
  font-size: 14px;
  line-height: 1.6;
}

.landing-footer {
  text-align: center;
  padding: 30px 20px 40px;
  color: #667085;
}

.landing-footer p {
  margin: 0 0 12px;
  font-size: 13px;
}

.landing-footer button {
  margin: 0 auto;
}

.not-found {
  margin: 40px 20px;
  text-align: center;
}

.not-found-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.not-found h2 {
  margin: 0 0 8px;
  font-size: 22px;
  color: #1f2933;
}

.not-found p {
  margin: 0 0 20px;
  color: #667085;
}

.primary,
.secondary,
.ghost {
  min-height: 40px;
  border-radius: 8px;
  padding: 0 16px;
  border: none;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
}

.primary {
  background: #0f766e;
  color: #ffffff;
}

.primary:hover {
  background: #0d6d66;
}

.secondary {
  background: #334155;
  color: #ffffff;
}

.ghost {
  background: transparent;
  color: #0f766e;
  border: 1px solid #0f766e;
}

.ghost:hover {
  background: #f0fdfa;
}

@media (min-width: 768px) {
  .landing-content {
    max-width: 600px;
    margin: 0 auto;
  }

  .hero-info {
    max-width: 600px;
    margin-left: auto;
    margin-right: auto;
  }

  .status-banner {
    max-width: 600px;
    margin-left: auto;
    margin-right: auto;
  }

  .hero-photo,
  .hero-placeholder {
    height: 280px;
  }
}

@media (max-width: 480px) {
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
