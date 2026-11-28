// Turkey Run — keyboard and mouse input. One job: turn raw events into a
// clean, edge-triggered input state the game loop can read each frame.

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set(); // keys pressed since the last frame was consumed
  let mouse = { x: -1, y: -1, clicked: false };

  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
    ArrowDown: 'down', KeyS: 'down',
    Enter: 'confirm', KeyP: 'pause', KeyM: 'mute',
  };

  function onKeyDown(event) {
    const action = KEYMAP[event.code];
    if (!action) return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
    if (!keys.has(action)) pressed.add(action);
    keys.add(action);
  }

  function onKeyUp(event) {
    const action = KEYMAP[event.code];
    if (action) keys.delete(action);
  }

  function onMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    mouse.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  }

  function onMouseDown(event) {
    onMouseMove(event);
    mouse.clicked = true;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);

  return {
    held(action) {
      return keys.has(action);
    },
    // True once per physical press; call once per frame per action.
    wasPressed(action) {
      return pressed.has(action);
    },
    click() {
      const c = mouse.clicked;
      mouse.clicked = false;
      return c ? { x: mouse.x, y: mouse.y } : null;
    },
    mousePos() {
      return { x: mouse.x, y: mouse.y };
    },
    // Called at the end of every frame so presses do not leak into the next.
    endFrame() {
      pressed.clear();
    },
  };
}
