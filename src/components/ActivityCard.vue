<script setup>
import { computed, reactive, ref } from 'vue'
import { formatDateTime } from '../utils/date'
import ShareModal from './ShareModal.vue'

const props = defineProps({
  activity: { type: Object, required: true },
  meta: { type: Object, required: true },
  registrations: { type: Array, default: () => [] },
  reviews: { type: Array, default: () => [] },
})

const emit = defineEmits(['join', 'favorite', 'review', 'status'])

const shareModalVisible = ref(false)

const joinForm = reactive({
  name: '',
  contact: '',
  note: '',
})

const reviewForm = reactive({
  activityRating: 5,
  organizerRating: 5,
  content: '',
})

const canJoin = computed(() => {
  return props.activity.status === '招募中' && !props.meta.isFull && !props.meta.isEnded && !props.meta.isDeadlinePast
})

const canReview = computed(() => props.meta.isEnded)

function submitJoin() {
  emit('join', props.activity.id, { ...joinForm })
  Object.assign(joinForm, { name: '', contact: '', note: '' })
}

function submitReview() {
  emit('review', props.activity.id, { ...reviewForm })
  Object.assign(reviewForm, { activityRating: 5, organizerRating: 5, content: '' })
}
</script>

<template>
  <article class="activity-card">
    <img v-if="activity.photo" class="activity-photo" :src="activity.photo" alt="活动照片" />
    <div class="card-main">
      <div class="card-topline">
        <span class="tag">{{ activity.type }}</span>
        <div class="topline-actions">
          <button class="ghost icon-text" type="button" @click="shareModalVisible = true">
            🔗 分享
          </button>
          <button class="ghost icon-text" type="button" @click="emit('favorite', activity.id)">
            {{ meta.isFavorite ? '★ 已收藏' : '☆ 收藏' }}
          </button>
        </div>
      </div>

      <h3>{{ activity.title }}</h3>

      <div class="meta-grid">
        <span>{{ activity.location }}</span>
        <span>{{ formatDateTime(activity.meetupTime) }}</span>
        <span>{{ activity.feeType }} · {{ activity.feeNote }}</span>
        <span>截止 {{ formatDateTime(activity.signupDeadline) }}</span>
      </div>

      <div class="status-row">
        <strong :class="['status', activity.status]">{{ activity.status }}</strong>
        <span>发起人：{{ activity.organizer }}</span>
        <span>评分：{{ meta.rating || '暂无' }}</span>
      </div>

      <div class="progress-wrap">
        <div class="progress-info">
          <span>{{ meta.joined }}/{{ activity.capacity }} 人</span>
          <span>{{ meta.progress }}%</span>
        </div>
        <div class="progress-bar">
          <i :style="{ width: `${meta.progress}%` }"></i>
        </div>
      </div>

      <div class="card-actions">
        <select :value="activity.status" @change="emit('status', activity.id, $event.target.value)">
          <option>招募中</option>
          <option>已满员</option>
          <option>已结束</option>
        </select>
      </div>

      <details class="detail-box">
        <summary>详情、报名与评价</summary>

        <div class="detail-grid">
          <form class="mini-form" @submit.prevent="submitJoin">
            <h4>报名</h4>
            <input v-model.trim="joinForm.name" required placeholder="姓名/昵称" :disabled="!canJoin" />
            <input v-model.trim="joinForm.contact" required placeholder="联系方式" :disabled="!canJoin" />
            <textarea v-model.trim="joinForm.note" placeholder="备注（可选）" :disabled="!canJoin"></textarea>
            <button class="primary" type="submit" :disabled="!canJoin">提交报名</button>
            <small v-if="!canJoin">当前活动不可报名</small>
          </form>

          <form class="mini-form" @submit.prevent="submitReview">
            <h4>评价</h4>
            <label>
              活动评分
              <input v-model.number="reviewForm.activityRating" min="1" max="5" type="number" :disabled="!canReview" />
            </label>
            <label>
              发起人评分
              <input v-model.number="reviewForm.organizerRating" min="1" max="5" type="number" :disabled="!canReview" />
            </label>
            <textarea v-model.trim="reviewForm.content" required placeholder="文字评价" :disabled="!canReview"></textarea>
            <button class="secondary" type="submit" :disabled="!canReview">提交评价</button>
            <small v-if="!canReview">活动结束后可评价</small>
          </form>
        </div>

        <div class="list-block">
          <h4>报名名单</h4>
          <p v-if="!registrations.length" class="empty">暂无报名</p>
          <ul v-else>
            <li v-for="item in registrations" :key="item.id">
              <strong>{{ item.name }}</strong>
              <span>{{ item.contact }}</span>
              <em v-if="item.note">{{ item.note }}</em>
            </li>
          </ul>
        </div>

        <div class="list-block">
          <h4>评价</h4>
          <p v-if="!reviews.length" class="empty">暂无评价</p>
          <ul v-else>
            <li v-for="item in reviews" :key="item.id">
              <strong>活动 {{ item.activityRating }} 星 · 发起人 {{ item.organizerRating }} 星</strong>
              <span>{{ item.content }}</span>
            </li>
          </ul>
        </div>
      </details>
    </div>

    <ShareModal
      :visible="shareModalVisible"
      :activity="activity"
      :meta="meta"
      @close="shareModalVisible = false"
    />
  </article>
</template>
