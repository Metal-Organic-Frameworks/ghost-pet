const { Machine, interpret } = require('xstate')
const petStates = require('./states')

const petMachine = Machine({
  id: 'ghostPet',
  initial: 'idle',
  states: petStates
})

let currentService = null

function createPetService() {
  if (currentService) {
    currentService.stop()
  }
  currentService = interpret(petMachine).start()
  return currentService
}

function sendPetEvent(event) {
  if (currentService) {
    currentService.send(event)
  }
}

function getCurrentState() {
  if (currentService) {
    return currentService.state.value
  }
  return 'idle'
}

module.exports = { createPetService, sendPetEvent, getCurrentState }
