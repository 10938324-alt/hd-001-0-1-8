import { computed, reactive, watch } from 'vue'
import {
  createActivity,
  createRegistration,
  createReview,
  loadBoardState,
  saveBoardState,
} from '../services/activityStore'
import { isPast } from '../utils/date'

export function useBoard() {
  const state = reactive(loadBoardState())

  watch(
    state,
    () => {
      saveBoardState(state)
    },
    { deep: true }
  )

  const registrationsByActivity = computed(() => {
    return state.registrations.reduce((map, item) => {
      map[item.activityId] = map[item.activityId] || []
      map[item.activityId].push(item)
      return map
    }, {})
  })

  const reviewsByActivity = computed(() => {
    return state.reviews.reduce((map, item) => {
      map[item.activityId] = map[item.activityId] || []
      map[item.activityId].push(item)
      return map
    }, {})
  })

  function getRegistrationCount(activityId) {
    return registrationsByActivity.value[activityId]?.length || 0
  }

  function getReviews(activityId) {
    return reviewsByActivity.value[activityId] || []
  }

  function getAverageRating(activityId) {
    const reviews = getReviews(activityId)
    if (!reviews.length) return 0
    const total = reviews.reduce((sum, item) => sum + item.activityRating, 0)
    return Number((total / reviews.length).toFixed(1))
  }

  function getActivityMeta(activity) {
    const joined = getRegistrationCount(activity.id)
    const rating = getAverageRating(activity.id)
    const progress = Math.min(100, Math.round((joined / activity.capacity) * 100))
    return {
      joined,
      rating,
      progress,
      isFull: joined >= activity.capacity,
      isEnded: activity.status === '已结束' || isPast(activity.meetupTime),
      isDeadlinePast: isPast(activity.signupDeadline),
      isFavorite: state.favorites.includes(activity.id),
    }
  }

  const rankedActivities = computed(() => {
    return [...state.activities]
      .map((activity) => {
        const joined = getRegistrationCount(activity.id)
        const rating = getAverageRating(activity.id)
        const score = joined * 2 + rating * 3
        return { ...activity, score, joined, rating }
      })
      .sort((a, b) => b.score - a.score)
  })

  const myJoinedActivities = computed(() => {
    const profileName = state.profile.name.trim().toLowerCase()
    const profileContact = state.profile.contact.trim().toLowerCase()
    const matchedRegistrations = state.registrations.filter((item) => {
      const name = item.name.trim().toLowerCase()
      const contact = item.contact.trim().toLowerCase()
      if (!profileName && !profileContact) return true
      return (profileName && name === profileName) || (profileContact && contact === profileContact)
    })
    const joinedIds = new Set(matchedRegistrations.map((item) => item.activityId))
    return state.activities
      .filter((activity) => joinedIds.has(activity.id))
      .map((activity) => ({ ...activity, meta: getActivityMeta(activity) }))
  })

  function addActivity(payload) {
    state.activities.unshift(createActivity(payload))
  }

  function updateActivityStatus(activityId, status) {
    const activity = state.activities.find((item) => item.id === activityId)
    if (activity) activity.status = status
  }

  function addRegistration(activityId, payload) {
    const activity = state.activities.find((item) => item.id === activityId)
    if (!activity) return { ok: false, message: '活动不存在' }

    const meta = getActivityMeta(activity)
    if (meta.isEnded) return { ok: false, message: '活动已结束，无法报名' }
    if (meta.isDeadlinePast) return { ok: false, message: '报名已截止' }
    if (meta.isFull || activity.status === '已满员') return { ok: false, message: '活动已满员' }

    state.registrations.push(createRegistration(activityId, payload))

    if (getRegistrationCount(activityId) >= activity.capacity) {
      activity.status = '已满员'
    }

    return { ok: true, message: '报名成功' }
  }

  function toggleFavorite(activityId) {
    const index = state.favorites.indexOf(activityId)
    if (index >= 0) {
      state.favorites.splice(index, 1)
    } else {
      state.favorites.push(activityId)
    }
  }

  function addReview(activityId, payload) {
    const activity = state.activities.find((item) => item.id === activityId)
    if (!activity) return { ok: false, message: '活动不存在' }

    const meta = getActivityMeta(activity)
    if (!meta.isEnded) return { ok: false, message: '活动结束后才能评价' }

    state.reviews.push(createReview(activityId, payload))
    return { ok: true, message: '评价已提交' }
  }

  return {
    state,
    registrationsByActivity,
    reviewsByActivity,
    rankedActivities,
    myJoinedActivities,
    addActivity,
    updateActivityStatus,
    addRegistration,
    toggleFavorite,
    addReview,
    getActivityMeta,
    getReviews,
  }
}
