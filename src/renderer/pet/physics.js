let isDragging = false
let dragOffset = { x: 0, y: 0 }
let velocity = { x: 0, y: 0 }
let position = { x: 0, y: 0 }
let originalPosition = { x: 0, y: 0 }

const SPRING_STIFFNESS = 0.05
const DAMPING = 0.85

function initPhysics(initialX, initialY) {
  position = { x: initialX, y: initialY }
  originalPosition = { x: initialX, y: initialY }
  velocity = { x: 0, y: 0 }
}

function startDrag(pointerX, pointerY, spriteX, spriteY) {
  isDragging = true
  dragOffset = {
    x: spriteX - pointerX,
    y: spriteY - pointerY
  }
  velocity = { x: 0, y: 0 }
}

function updateDrag(pointerX, pointerY) {
  if (isDragging) {
    position = {
      x: pointerX + dragOffset.x,
      y: pointerY + dragOffset.y
    }
  }
}

function endDrag(pointerX, pointerY) {
  if (isDragging) {
    isDragging = false
    velocity = {
      x: (pointerX + dragOffset.x - position.x) * 0.5,
      y: (pointerY + dragOffset.y - position.y) * 0.5
    }
  }
}

function updatePhysics(delta) {
  if (!isDragging) {
    const dx = originalPosition.x - position.x
    const dy = originalPosition.y - position.y

    velocity.x += dx * SPRING_STIFFNESS
    velocity.y += dy * SPRING_STIFFNESS

    velocity.x *= DAMPING
    velocity.y *= DAMPING

    position.x += velocity.x
    position.y += velocity.y
  }

  return { ...position }
}

function getPosition() {
  return { ...position }
}

function setOriginalPosition(x, y) {
  originalPosition = { x, y }
}

module.exports = {
  initPhysics, startDrag, updateDrag, endDrag, updatePhysics, getPosition, setOriginalPosition, isDragging
}
