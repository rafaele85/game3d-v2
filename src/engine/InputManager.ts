export type InputState = {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
};

export type InputManager = {
  state: InputState;
  cleanup: () => void;
};

export const createInputManager = (): InputManager => {
  const state: InputState = {
    forward: false,
    backward: false,
    left: false,
    right: false,
  };

  const handleKeyDown = (event: KeyboardEvent): void => {
    switch (event.code) {
    case 'KeyW':
      state.forward = true;
      break;
    case 'KeyS':
      state.backward = true;
      break;
    case 'KeyA':
      state.left = true;
      break;
    case 'KeyD':
      state.right = true;
      break;
    }
  };

  const handleKeyUp = (event: KeyboardEvent): void => {
    switch (event.code) {
    case 'KeyW':
      state.forward = false;
      break;
    case 'KeyS':
      state.backward = false;
      break;
    case 'KeyA':
      state.left = false;
      break;
    case 'KeyD':
      state.right = false;
      break;
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);

  const cleanup = (): void => {
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
  };

  return { state, cleanup };
};
