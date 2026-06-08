const Store = require('electron-store')

const defaultPetState = {
  hunger: 100,
  lastFed: Date.now(),
  lastForage: null,
  state: 'idle'
}

const petStore = new Store({
  defaults: defaultPetState
})

function getPetState() {
  return petStore.store
}

function setPetState(key, value) {
  petStore.set(key, value)
}

function getHunger() {
  return petStore.get('hunger')
}

function setHunger(value) {
  petStore.set('hunger', Math.max(0, Math.min(100, value)))
}

function feedPet(amount = 20) {
  const currentHunger = getHunger()
  setHunger(currentHunger + amount)
  petStore.set('lastFed', Date.now())
}

module.exports = { getPetState, setPetState, getHunger, setHunger, feedPet }
