let animationFrame = null
let currentAnimation = null

function idleAnimation(sprite) {
  let time = 0
  return (delta) => {
    time += delta
    sprite.y = Math.sin(time * 0.003) * 3
  }
}

function playfulAnimation(sprite) {
  let time = 0
  return (delta) => {
    time += delta
    sprite.y = Math.sin(time * 0.01) * 8
    sprite.rotation = Math.sin(time * 0.005) * 0.2
  }
}

function eatingAnimation(sprite) {
  let time = 0
  return (delta) => {
    time += delta
    sprite.scale.set(1 + Math.sin(time * 0.02) * 0.1)
  }
}

function quietAnimation(sprite) {
  sprite.alpha = 0.3
  return () => {}
}

function setAnimation(sprite, state) {
  sprite.alpha = 1
  sprite.rotation = 0
  sprite.scale.set(1)

  switch (state) {
    case 'idle':
      currentAnimation = idleAnimation(sprite)
      break
    case 'playful':
      currentAnimation = playfulAnimation(sprite)
      break
    case 'eating':
      currentAnimation = eatingAnimation(sprite)
      break
    case 'quiet':
      currentAnimation = quietAnimation(sprite)
      break
    default:
      currentAnimation = idleAnimation(sprite)
  }
}

function updateAnimation(delta) {
  if (currentAnimation) {
    currentAnimation(delta)
  }
}

function stopAnimation() {
  currentAnimation = null
}

module.exports = { setAnimation, updateAnimation, stopAnimation }
