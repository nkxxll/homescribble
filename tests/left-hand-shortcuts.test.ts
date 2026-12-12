import { describe, expect, test } from 'bun:test';
import { LEFT_HAND_TOOL_SHORTCUTS, resolveLeftHandTool } from '../src/left-hand-shortcuts';

function event(partial: {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  repeat?: boolean;
  target?: EventTarget | null;
}) {
  return {
    key: partial.key,
    ctrlKey: partial.ctrlKey ?? false,
    metaKey: partial.metaKey ?? false,
    altKey: partial.altKey ?? false,
    shiftKey: partial.shiftKey ?? false,
    repeat: partial.repeat ?? false,
    target: partial.target ?? null,
  };
}

function element(tag: string, extras: Record<string, unknown> = {}) {
  return {
    tagName: tag,
    isContentEditable: false,
    closest: () => null,
    ...extras,
  } as unknown as HTMLElement;
}

describe('left-hand Excalidraw shortcuts', () => {
  test('maps left-hand keys onto right-hand-only tools', () => {
    expect(LEFT_HAND_TOOL_SHORTCUTS).toEqual({
      w: 'ellipse',
      c: 'line',
      z: 'text',
      b: 'laser',
      '`': 'image',
    });
  });

  test('resolves aliases without modifiers', () => {
    expect(resolveLeftHandTool(event({ key: 'w' }))).toBe('ellipse');
    expect(resolveLeftHandTool(event({ key: 'W' }))).toBe('ellipse');
    expect(resolveLeftHandTool(event({ key: 'c' }))).toBe('line');
    expect(resolveLeftHandTool(event({ key: 'z' }))).toBe('text');
    expect(resolveLeftHandTool(event({ key: 'b' }))).toBe('laser');
    expect(resolveLeftHandTool(event({ key: '`' }))).toBe('image');
  });

  test('ignores modifiers, repeats, and unrelated keys', () => {
    expect(resolveLeftHandTool(event({ key: 'w', ctrlKey: true }))).toBeNull();
    expect(resolveLeftHandTool(event({ key: 'w', metaKey: true }))).toBeNull();
    expect(resolveLeftHandTool(event({ key: 'w', altKey: true }))).toBeNull();
    expect(resolveLeftHandTool(event({ key: 'w', shiftKey: true }))).toBeNull();
    expect(resolveLeftHandTool(event({ key: 'w', repeat: true }))).toBeNull();
    expect(resolveLeftHandTool(event({ key: 'o' }))).toBeNull();
    expect(resolveLeftHandTool(event({ key: 'r' }))).toBeNull();
  });

  test('ignores typing targets and busy editor state', () => {
    expect(resolveLeftHandTool(event({ key: 'w', target: element('INPUT') }))).toBeNull();
    expect(resolveLeftHandTool(event({ key: 'c', target: element('DIV', { isContentEditable: true }) }))).toBeNull();
    expect(resolveLeftHandTool(event({ key: 'z' }), { openDialog: { name: 'help' }, openPopup: null, openMenu: null, openSidebar: null, editingTextElement: null, newElement: null })).toBeNull();
    expect(resolveLeftHandTool(event({ key: 'z' }), { openDialog: null, openPopup: null, openMenu: null, openSidebar: null, editingTextElement: { id: 't' }, newElement: null })).toBeNull();
    expect(resolveLeftHandTool(event({ key: 'b' }), { openDialog: null, openPopup: null, openMenu: null, openSidebar: null, editingTextElement: null, newElement: null, viewModeEnabled: true })).toBeNull();
  });
});
