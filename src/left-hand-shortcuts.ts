/** Left-hand aliases for Excalidraw tools whose defaults sit on the right. */
export const LEFT_HAND_TOOL_SHORTCUTS = {
  w: 'ellipse',
  c: 'line',
  z: 'text',
  b: 'laser',
  '`': 'image',
} as const;

export type LeftHandTool = (typeof LEFT_HAND_TOOL_SHORTCUTS)[keyof typeof LEFT_HAND_TOOL_SHORTCUTS];

export const LEFT_HAND_SHORTCUT_HELP = [
  { key: 'W', tool: 'Ellipse', replaces: 'O' },
  { key: 'C', tool: 'Line', replaces: 'L' },
  { key: 'X', tool: 'Draw', replaces: 'P' },
  { key: 'Z', tool: 'Text', replaces: 'T' },
  { key: 'B', tool: 'Laser', replaces: 'K' },
  { key: '`', tool: 'Image', replaces: '9' },
] as const;

function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  const element = target as HTMLElement;
  if (element.isContentEditable) return true;
  const tag = element.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return typeof element.closest === 'function'
    && !!element.closest('[contenteditable="true"], .excalidraw-wysiwyg, input, textarea, select');
}

export type ShortcutAppState = {
  openDialog: unknown;
  openPopup: unknown;
  openMenu: unknown;
  openSidebar: unknown;
  editingTextElement: unknown;
  newElement: unknown;
  viewModeEnabled?: boolean;
};

/** Returns the tool to activate for a left-hand shortcut, or null to ignore. */
export function resolveLeftHandTool(
  event: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey' | 'repeat' | 'target'>,
  appState?: ShortcutAppState | null,
): LeftHandTool | null {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return null;
  if (isEditableTarget(event.target)) return null;
  if (appState) {
    if (appState.viewModeEnabled) return null;
    if (appState.openDialog || appState.openPopup || appState.openMenu || appState.openSidebar) return null;
    if (appState.editingTextElement || appState.newElement) return null;
  }
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  return LEFT_HAND_TOOL_SHORTCUTS[key as keyof typeof LEFT_HAND_TOOL_SHORTCUTS] ?? null;
}
