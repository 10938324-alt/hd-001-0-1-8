<script setup>
import { ref, watch, onMounted } from 'vue'
import { formatDateTime } from '../utils/date'

const props = defineProps({
  activity: { type: Object, required: true },
  meta: { type: Object, required: true },
})

const canvasRef = ref(null)
const cardImageUrl = ref('')

const typeColors = {
  '羽毛球': { bg: '#dff7f2', text: '#0f766e' },
  '桌游': { bg: '#e0e7ff', text: '#4338ca' },
  '骑行': { bg: '#fef3c7', text: '#92400e' },
  '读书': { bg: '#fce7f3', text: '#9d174d' },
  '露营': { bg: '#dcfce7', text: '#166534' },
  '观影': { bg: '#f3e8ff', text: '#6b21a8' },
  '饭搭子': { bg: '#fed7aa', text: '#9a3412' },
}

function getTypeColor(type) {
  return typeColors[type] || { bg: '#eef2f6', text: '#475467' }
}

function wrapText(ctx, text, maxWidth) {
  const lines = []
  let currentLine = ''
  const chars = text.split('')

  for (let i = 0; i < chars.length; i++) {
    const testLine = currentLine + chars[i]
    const metrics = ctx.measureText(testLine)
    if (metrics.width > maxWidth && currentLine) {
      lines.push(currentLine)
      currentLine = chars[i]
    } else {
      currentLine = testLine
    }
  }
  if (currentLine) {
    lines.push(currentLine)
  }
  return lines
}

function generateCard() {
  const canvas = canvasRef.value
  if (!canvas) return

  const ctx = canvas.getContext('2d')
  const width = 600
  const height = 800
  canvas.width = width
  canvas.height = height

  const gradient = ctx.createLinearGradient(0, 0, 0, height)
  gradient.addColorStop(0, '#0f766e')
  gradient.addColorStop(1, '#134e4a')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)

  ctx.fillStyle = '#ffffff'
  roundRect(ctx, 30, 100, 540, 620, 20)
  ctx.fill()

  const typeColor = getTypeColor(props.activity.type)
  ctx.fillStyle = typeColor.bg
  ctx.beginPath()
  ctx.arc(90, 160, 32, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = typeColor.text
  ctx.font = 'bold 15px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(props.activity.type, 90, 160)

  ctx.fillStyle = '#1f2933'
  ctx.font = 'bold 28px sans-serif'
  ctx.textAlign = 'left'
  const titleLines = wrapText(ctx, props.activity.title, 400)
  titleLines.slice(0, 2).forEach((line, index) => {
    ctx.fillText(line, 140, 150 + index * 36)
  })

  ctx.strokeStyle = '#e5e7eb'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(60, 240)
  ctx.lineTo(540, 240)
  ctx.stroke()

  const infoItems = [
    { icon: '📍', label: '活动地点', value: props.activity.location },
    { icon: '🕐', label: '活动时间', value: formatDateTime(props.activity.meetupTime) },
    { icon: '⏰', label: '报名截止', value: formatDateTime(props.activity.signupDeadline) },
    { icon: '👤', label: '发起人', value: props.activity.organizer },
    { icon: '💰', label: '费用说明', value: `${props.activity.feeType} · ${props.activity.feeNote}` },
  ]

  let y = 290
  infoItems.forEach((item) => {
    ctx.font = '22px sans-serif'
    ctx.fillText(item.icon, 60, y)

    ctx.fillStyle = '#667085'
    ctx.font = '13px sans-serif'
    ctx.fillText(item.label, 100, y - 8)

    ctx.fillStyle = '#1f2933'
    ctx.font = '16px sans-serif'
    const valueLines = wrapText(ctx, item.value, 420)
    valueLines.slice(0, 2).forEach((line, idx) => {
      ctx.fillText(line, 100, y + 14 + idx * 22)
    })

    y += 70
  })

  const statusY = 650
  const statusText = props.meta.isEnded
    ? '活动已结束'
    : props.meta.isFull || props.activity.status === '已满员'
      ? '活动已满员'
      : props.meta.isDeadlinePast
        ? '报名已截止'
        : '火热招募中'

  const statusColor = props.meta.isEnded
    ? '#475467'
    : props.meta.isFull || props.activity.status === '已满员'
      ? '#9a3412'
      : '#0f766e'

  const statusBg = props.meta.isEnded
    ? '#e4e7ec'
    : props.meta.isFull || props.activity.status === '已满员'
      ? '#ffedd5'
      : '#dff7f2'

  ctx.fillStyle = statusBg
  roundRect(ctx, 60, statusY, 200, 44, 22)
  ctx.fill()

  ctx.fillStyle = statusColor
  ctx.font = 'bold 15px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(statusText, 160, statusY + 28)

  ctx.fillStyle = '#667085'
  ctx.font = '14px sans-serif'
  ctx.textAlign = 'right'
  const capacityText = `${props.meta.joined}/${props.activity.capacity} 人已报名`
  ctx.fillText(capacityText, 540, statusY + 28)

  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
  ctx.font = 'bold 20px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('兴趣约局信息板', width / 2, 60)

  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
  ctx.font = '13px sans-serif'
  ctx.fillText('扫码或打开链接立即报名', width / 2, 755)

  const qrSize = 80
  const qrX = (width - qrSize) / 2
  const qrY = 755 - qrSize - 10
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(qrX, qrY, qrSize, qrSize)

  ctx.strokeStyle = '#d1d5db'
  ctx.lineWidth = 2
  ctx.strokeRect(qrX, qrY, qrSize, qrSize)

  ctx.fillStyle = '#374151'
  const cellSize = 6
  const padding = 8
  const gridSize = Math.floor((qrSize - padding * 2) / cellSize)
  for (let i = 0; i < gridSize; i++) {
    for (let j = 0; j < gridSize; j++) {
      const seed = (i * 13 + j * 7 + props.activity.id.length) % 10
      if (seed > 4) {
        ctx.fillRect(qrX + padding + j * cellSize, qrY + padding + i * cellSize, cellSize, cellSize)
      }
    }
  }

  cardImageUrl.value = canvas.toDataURL('image/png')
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function downloadCard() {
  if (!cardImageUrl.value) return
  const link = document.createElement('a')
  link.download = `${props.activity.title}-分享卡片.png`
  link.href = cardImageUrl.value
  link.click()
}

defineExpose({ generateCard, cardImageUrl, downloadCard })

onMounted(() => {
  generateCard()
})

watch(() => [props.activity, props.meta], () => {
  generateCard()
}, { deep: true })
</script>

<template>
  <div class="share-card-wrapper">
    <canvas ref="canvasRef" class="share-canvas"></canvas>
  </div>
</template>

<style scoped>
.share-card-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
}

.share-canvas {
  max-width: 100%;
  height: auto;
  border-radius: 12px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.15);
}
</style>
