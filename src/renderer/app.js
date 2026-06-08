const { ipcRenderer } = require('electron')

const canvas = document.getElementById('ghostCanvas')
const ctx = canvas.getContext('2d')
const ghostContainer = document.getElementById('ghostContainer')
const speechBubble = document.getElementById('speechBubble')
const hungerFill = document.getElementById('hungerFill')
const settingsPanel = document.getElementById('settingsPanel')
const settingsClose = document.getElementById('settingsClose')
const contextMenu = document.getElementById('contextMenu')
const foodItem = document.getElementById('foodItem')
const forageItem = document.getElementById('forageItem')
const opacitySlider = document.getElementById('opacitySlider')
const sizeSlider = document.getElementById('sizeSlider')
const quietModeToggle = document.getElementById('quietModeToggle')
const soundToggle = document.getElementById('soundToggle')
const ctxFeed = document.getElementById('ctxFeed')
const ctxQuiet = document.getElementById('ctxQuiet')
const ctxSettings = document.getElementById('ctxSettings')
const ctxClose = document.getElementById('ctxClose')

let isDragging = false
let isQuietMode = false
let isFullscreen = false
let hunger = 100
let lastFed = Date.now()
let isForaging = false
let cleaningInterval = null
let hungerInterval = null

// 动画状态
let floatOffset = 0
let blinkState = 0 // 0: 睁眼, 1: 闭眼
let blinkTimer = 0
let nextBlinkTime = Math.random() * 3000 + 2000
let spinAnimation = null
let spinProgress = 0

const HUNGER_DECREASE_RATE = 0.02
const FORAGE_THRESHOLD = 20
const FORAGE_DURATION = 5000
const CLEANING_INTERVAL = 60000

const speechMessages = {
  hungry: ['肚子饿了...', '想吃东西~', '找点好吃的'],
  eating: ['好吃!', '真美味~', '谢谢主人'],
  foraging: ['我出去一下~', '马上回来!'],
  returned: ['找到东西啦!', '带礼物给你~'],
  cleaning: ['洗洗脸~', '保持干净']
}

function getRandomMessage(type) {
  return speechMessages[type][Math.floor(Math.random() * speechMessages[type].length)]
}

function showSpeech(message, duration = 2000) {
  speechBubble.textContent = message
  speechBubble.classList.add('show')
  setTimeout(() => {
    speechBubble.classList.remove('show')
  }, duration)
}

function updateHungerBar() {
  hungerFill.style.width = `${hunger}%`
}

function applyQuietMode(enable) {
  isQuietMode = enable
  if (enable) {
    canvas.style.opacity = 0.4
    canvas.style.transform = 'scale(0.6)'
  } else {
    canvas.style.opacity = 0.95
    canvas.style.transform = 'scale(1)'
  }
  quietModeToggle.classList.toggle('active', enable)
}

function applyOpacity(value) {
  canvas.style.opacity = value
}

function applySize(value) {
  const scale = 0.5 + (value * 0.5)
  canvas.style.transform = `scale(${scale})`
}

// Canvas 绘制幽灵 - 基于参考图风格，实现3D旋转效果
function drawGhost() {
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  
  const centerX = canvas.width / 2
  const centerY = canvas.height / 2 + floatOffset
  
  // 计算旋转角度和缩放
  let rotationAngle = 0
  let scaleX = 1
  let scaleY = 1
  let isBack = false
  
  if (spinAnimation) {
    rotationAngle = spinProgress * Math.PI * 2
    
    if (spinAnimation === 'horizontal') {
      // 水平旋转：正面(1) -> 侧面(0.3) -> 背面(1) -> 侧面(0.3) -> 正面(1)
      const cosValue = Math.cos(rotationAngle)
      scaleX = Math.abs(cosValue) * 0.7 + 0.3 // 最窄0.3，最宽1
      
      // 判断是正面还是背面
      isBack = cosValue < 0
    } else if (spinAnimation === 'vertical') {
      // 垂直旋转：轨迹是圆
      const radius = 30
      const offsetX = Math.cos(rotationAngle) * radius
      const offsetY = Math.sin(rotationAngle) * radius * 0.3
      
      // 根据位置计算缩放
      const depth = (Math.sin(rotationAngle) + 1) / 2 // 0到1
      scaleX = 0.5 + depth * 0.5
      scaleY = 0.8 + (1 - depth) * 0.2
      
      ctx.save()
      ctx.translate(offsetX, offsetY)
    }
  }
  
  ctx.save()
  ctx.translate(centerX, centerY)
  ctx.scale(scaleX, scaleY)
  ctx.translate(-centerX, -centerY)
  
  // 绘制幽灵身体
  drawGhostBody(centerX, centerY, isBack)
  
  // 如果不是背面，绘制五官
  if (!isBack) {
    drawEyes(centerX, centerY, scaleX)
    drawMouth(centerX, centerY)
    drawCheeks(centerX, centerY)
  } else {
    // 背面可以画一些简单的线条表示背面
    drawBackDetail(centerX, centerY)
  }
  
  ctx.restore()
  
  if (spinAnimation === 'vertical') {
    ctx.restore()
  }
}

function drawGhostBody(centerX, centerY, isBack) {
  ctx.beginPath()
  
  // 从顶部开始
  ctx.moveTo(centerX, centerY - 45)
  
  // 右侧身体 - 圆润的曲线
  ctx.bezierCurveTo(
    centerX + 35, centerY - 45,
    centerX + 40, centerY - 20,
    centerX + 42, centerY + 5
  )
  
  // 右侧小手
  ctx.bezierCurveTo(
    centerX + 48, centerY + 15,
    centerX + 45, centerY + 25,
    centerX + 40, centerY + 20
  )
  
  // 右侧身体继续向下
  ctx.bezierCurveTo(
    centerX + 38, centerY + 30,
    centerX + 35, centerY + 40,
    centerX + 25, centerY + 45
  )
  
  // 底部波浪
  ctx.bezierCurveTo(
    centerX + 15, centerY + 50,
    centerX + 5, centerY + 45,
    centerX, centerY + 48
  )
  
  ctx.bezierCurveTo(
    centerX - 5, centerY + 45,
    centerX - 15, centerY + 50,
    centerX - 25, centerY + 45
  )
  
  // 左侧身体
  ctx.bezierCurveTo(
    centerX - 35, centerY + 40,
    centerX - 38, centerY + 30,
    centerX - 40, centerY + 20
  )
  
  // 左侧小手
  ctx.bezierCurveTo(
    centerX - 45, centerY + 25,
    centerX - 48, centerY + 15,
    centerX - 42, centerY + 5
  )
  
  // 左侧身体向上
  ctx.bezierCurveTo(
    centerX - 40, centerY - 20,
    centerX - 35, centerY - 45,
    centerX, centerY - 45
  )
  
  ctx.closePath()
  
  // 填充
  if (isBack) {
    // 背面稍微暗一点
    ctx.fillStyle = 'rgba(240, 240, 240, 0.95)'
  } else {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
  }
  ctx.fill()
  
  // 描边
  ctx.strokeStyle = '#000'
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke()
}

function drawEyes(centerX, centerY, scaleX) {
  const eyeY = centerY - 12
  
  // 根据缩放调整眼睛位置
  const eyeOffset = 16 * scaleX
  const leftEyeX = centerX - eyeOffset
  const rightEyeX = centerX + eyeOffset
  
  if (blinkState === 1) {
    // 闭眼
    ctx.beginPath()
    ctx.arc(leftEyeX, eyeY, 6, 0.2 * Math.PI, 0.8 * Math.PI)
    ctx.strokeStyle = '#000'
    ctx.lineWidth = 2
    ctx.stroke()
    
    ctx.beginPath()
    ctx.arc(rightEyeX, eyeY, 6, 0.2 * Math.PI, 0.8 * Math.PI)
    ctx.stroke()
  } else {
    // 睁眼
    ctx.fillStyle = '#000'
    
    // 根据侧面程度调整眼睛大小
    const eyeWidth = 6 * scaleX
    const eyeHeight = 8
    
    // 左眼
    ctx.beginPath()
    ctx.ellipse(leftEyeX, eyeY, eyeWidth, eyeHeight, -0.15, 0, Math.PI * 2)
    ctx.fill()
    
    // 右眼
    ctx.beginPath()
    ctx.ellipse(rightEyeX, eyeY, eyeWidth, eyeHeight, 0.15, 0, Math.PI * 2)
    ctx.fill()
    
    // 眼睛高光
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.arc(leftEyeX - 1, eyeY - 2, 2, 0, Math.PI * 2)
    ctx.fill()
    
    ctx.beginPath()
    ctx.arc(rightEyeX - 1, eyeY - 2, 2, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawMouth(centerX, centerY) {
  const mouthY = centerY + 2
  
  if (hunger <= FORAGE_THRESHOLD) {
    // 饥饿表情
    ctx.beginPath()
    ctx.ellipse(centerX, mouthY + 2, 5, 4, 0, 0, Math.PI * 2)
    ctx.fillStyle = '#ff6b6b'
    ctx.fill()
    ctx.strokeStyle = '#000'
    ctx.lineWidth = 1.5
    ctx.stroke()
  } else {
    // 正常微笑
    ctx.beginPath()
    ctx.arc(centerX, mouthY, 4, 0.1 * Math.PI, 0.9 * Math.PI)
    ctx.strokeStyle = '#000'
    ctx.lineWidth = 1.5
    ctx.stroke()
  }
}

function drawCheeks(centerX, centerY) {
  ctx.fillStyle = 'rgba(255, 182, 193, 0.3)'
  
  // 左腮红
  ctx.beginPath()
  ctx.arc(centerX - 26, centerY - 2, 2, 0, Math.PI * 2)
  ctx.fill()
  
  // 右腮红
  ctx.beginPath()
  ctx.arc(centerX + 26, centerY - 2, 2, 0, Math.PI * 2)
  ctx.fill()
}

function drawBackDetail(centerX, centerY) {
  // 背面可以画一些简单的线条或图案
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)'
  ctx.lineWidth = 1
  
  // 画一条中线表示背面
  ctx.beginPath()
  ctx.moveTo(centerX, centerY - 30)
  ctx.lineTo(centerX, centerY + 30)
  ctx.stroke()
}

// 动画循环
function animate(timestamp) {
  // 浮动动画
  floatOffset = Math.sin(timestamp * 0.003) * 4
  
  // 眨眼动画
  blinkTimer += 16
  if (blinkState === 0 && blinkTimer > nextBlinkTime) {
    blinkState = 1
    blinkTimer = 0
  } else if (blinkState === 1 && blinkTimer > 150) {
    blinkState = 0
    blinkTimer = 0
    nextBlinkTime = Math.random() * 3000 + 2000
  }
  
  // 旋转动画 - 2-3秒完成一圈
  if (spinAnimation) {
    spinProgress += 0.005 // 速度慢，约3秒完成一圈
    if (spinProgress >= 1) {
      spinProgress = 0
      spinAnimation = null
    }
  }
  
  drawGhost()
  requestAnimationFrame(animate)
}

// 开始动画
requestAnimationFrame(animate)

function handleClick() {
  if (isDragging || isQuietMode) return
  
  // 随机选择旋转方向
  const animations = ['horizontal', 'vertical']
  spinAnimation = animations[Math.floor(Math.random() * animations.length)]
  spinProgress = 0
}

let dragStartX = 0
let dragStartY = 0
let windowStartX = 0
let windowStartY = 0

function startDrag(e) {
  isDragging = true
  dragStartX = e.screenX
  dragStartY = e.screenY
  const windowPos = ipcRenderer.sendSync('get-window-position')
  windowStartX = windowPos.x
  windowStartY = windowPos.y
}

function updateDrag(e) {
  if (isDragging) {
    const deltaX = e.screenX - dragStartX
    const deltaY = e.screenY - dragStartY
    const newX = windowStartX + deltaX
    const newY = windowStartY + deltaY
    ipcRenderer.send('set-window-position', newX, newY)
  }
}

function endDrag() {
  if (isDragging) {
    isDragging = false
  }
}

function feedPet() {
  if (isForaging) return
  
  hunger = Math.min(100, hunger + 20)
  lastFed = Date.now()
  updateHungerBar()
  
  showSpeech(getRandomMessage('eating'))
  
  foodItem.style.left = '50px'
  foodItem.style.top = '60px'
  foodItem.classList.add('appear')
  
  setTimeout(() => {
    foodItem.classList.remove('appear')
  }, 1500)
}

function startForaging() {
  if (isForaging || isQuietMode) return
  
  isForaging = true
  showSpeech(getRandomMessage('foraging'))
  
  setTimeout(() => {
    canvas.style.opacity = 0
  }, 1000)
  
  setTimeout(() => {
    canvas.style.opacity = 0.95
    
    forageItem.style.left = '70px'
    forageItem.style.top = '80px'
    forageItem.classList.add('appear')
    showSpeech(getRandomMessage('returned'))
    
    hunger = Math.min(100, hunger + 10)
    updateHungerBar()
    isForaging = false
    
    setTimeout(() => {
      forageItem.classList.remove('appear')
    }, 3000)
  }, FORAGE_DURATION)
}

function startCleaning() {
  if (isForaging || isQuietMode) return
  
  showSpeech(getRandomMessage('cleaning'))
  
  setTimeout(() => {
  }, 2000)
}

function updateHunger() {
  if (isQuietMode || isForaging) return
  
  const now = Date.now()
  const elapsed = (now - lastFed) / 1000
  hunger = Math.max(0, 100 - (elapsed * HUNGER_DECREASE_RATE))
  updateHungerBar()
  
  if (hunger <= FORAGE_THRESHOLD && !isForaging) {
    const randomDelay = 3000 + Math.random() * 5000
    setTimeout(() => {
      if (hunger <= FORAGE_THRESHOLD && !isForaging) {
        startForaging()
      }
    }, randomDelay)
  }
}

function handleContextMenu(e) {
  e.preventDefault()
  contextMenu.style.left = `${e.clientX}px`
  contextMenu.style.top = `${e.clientY}px`
  contextMenu.classList.add('show')
}

function closeContextMenu() {
  contextMenu.classList.remove('show')
}

function toggleSettings() {
  settingsPanel.classList.toggle('show')
}

function handleSliderChange(slider, callback) {
  slider.addEventListener('click', (e) => {
    const rect = slider.getBoundingClientRect()
    const percent = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
    const thumb = slider.querySelector('.slider-thumb')
    thumb.style.left = `${percent}%`
    callback(percent / 100)
  })
}

function handleToggle(toggle, callback) {
  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active')
    callback(toggle.classList.contains('active'))
  })
}

// 事件监听
let mouseDownTime = 0
let isMouseDown = false

ghostContainer.addEventListener('mousedown', (e) => {
  if (e.button === 2) return
  mouseDownTime = Date.now()
  isMouseDown = true
  startDrag(e)
})

document.addEventListener('mousemove', updateDrag)

document.addEventListener('mouseup', (e) => {
  if (!isMouseDown) return
  isMouseDown = false
  endDrag()
  
  const clickDuration = Date.now() - mouseDownTime
  if (clickDuration < 200) {
    handleClick()
  }
})

ghostContainer.addEventListener('contextmenu', handleContextMenu)
document.addEventListener('click', closeContextMenu)

settingsClose.addEventListener('click', toggleSettings)
ctxFeed.addEventListener('click', () => { feedPet(); closeContextMenu(); })
ctxQuiet.addEventListener('click', () => { applyQuietMode(!isQuietMode); closeContextMenu(); })
ctxSettings.addEventListener('click', () => { toggleSettings(); closeContextMenu(); })
// 关闭按钮事件
if (ctxClose) {
  ctxClose.addEventListener('click', (e) => {
    e.stopPropagation()
    console.log('Close button clicked')
    closeContextMenu()
    ipcRenderer.send('close-app')
  })
} else {
  console.error('Close button not found')
}

handleSliderChange(opacitySlider, applyOpacity)
handleSliderChange(sizeSlider, applySize)
handleToggle(quietModeToggle, applyQuietMode)
handleToggle(soundToggle, (enabled) => {
})

ipcRenderer.on('fullscreen-change', (event, fullscreen) => {
  isFullscreen = fullscreen
  if (fullscreen) {
    applyQuietMode(true)
  }
})

hungerInterval = setInterval(updateHunger, 1000)

cleaningInterval = setInterval(() => {
  if (Math.random() < 0.3) {
    startCleaning()
  }
}, CLEANING_INTERVAL)

updateHungerBar()