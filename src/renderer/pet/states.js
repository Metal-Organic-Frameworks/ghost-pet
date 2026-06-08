const petStates = {
  idle: {
    on: {
      CLICK: 'playful',
      DRAG_START: 'dragged',
      HUNGRY: 'hungry',
      FULLSCREEN: 'quiet',
      FEED: 'eating'
    }
  },
  playful: {
    after: {
      delay: 2000,
      target: 'idle'
    },
    on: {
      CLICK: 'playful',
      DRAG_START: 'dragged',
      FEED: 'eating'
    }
  },
  dragged: {
    on: {
      DRAG_END: 'idle',
      FEED: 'eating'
    }
  },
  hungry: {
    on: {
      FEED: 'eating',
      CLICK: 'playful',
      DRAG_START: 'dragged',
      FORAGE: 'foraging'
    }
  },
  eating: {
    after: {
      delay: 1500,
      target: 'idle'
    },
    on: {
      FEED: 'eating'
    }
  },
  foraging: {
    after: {
      delay: 8000,
      target: 'returning'
    }
  },
  returning: {
    after: {
      delay: 2000,
      target: 'idle'
    }
  },
  quiet: {
    on: {
      FULLSCREEN_END: 'idle',
      MANUAL_QUIET_END: 'idle'
    }
  }
}

module.exports = petStates
