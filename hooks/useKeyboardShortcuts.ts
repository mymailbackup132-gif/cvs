import { useEffect } from 'react';

interface KeyboardShortcutHandlers {
  onUndo?: () => void;
  onRedo?: () => void;
  onSave?: () => void;
  onBackup?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
}

export const useKeyboardShortcuts = (handlers: KeyboardShortcutHandlers) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Check if we're in an input field or textarea
      const target = event.target as HTMLElement;
      const isInputField = target.tagName === 'INPUT' || 
                          target.tagName === 'TEXTAREA' || 
                          target.contentEditable === 'true';

      // Only handle shortcuts when not in input fields (except for Ctrl+Z/Y which should work everywhere)
      const isUndoRedo = (event.ctrlKey || event.metaKey) && (event.key === 'z' || event.key === 'y');
      
      if (!isUndoRedo && isInputField) {
        return;
      }

      // Handle Ctrl/Cmd + Z (Undo)
      if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
        if (handlers.canUndo && handlers.onUndo) {
          event.preventDefault();
          handlers.onUndo();
        }
        return;
      }

      // Handle Ctrl/Cmd + Shift + Z or Ctrl/Cmd + Y (Redo)
      if (((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'Z') ||
          ((event.ctrlKey || event.metaKey) && event.key === 'y')) {
        if (handlers.canRedo && handlers.onRedo) {
          event.preventDefault();
          handlers.onRedo();
        }
        return;
      }

      // Handle Ctrl/Cmd + S (Save)
      if ((event.ctrlKey || event.metaKey) && event.key === 's') {
        if (handlers.onSave) {
          event.preventDefault();
          handlers.onSave();
        }
        return;
      }

      // Handle Ctrl/Cmd + B (Backup)
      if ((event.ctrlKey || event.metaKey) && event.key === 'b') {
        if (handlers.onBackup) {
          event.preventDefault();
          handlers.onBackup();
        }
        return;
      }
    };

    // Add event listener
    document.addEventListener('keydown', handleKeyDown);

    // Cleanup
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handlers]);

  // Return the keyboard shortcuts info for display
  return {
    shortcuts: [
      { key: 'Ctrl+Z', mac: '⌘Z', description: 'Undo', available: handlers.canUndo },
      { key: 'Ctrl+Shift+Z', mac: '⌘⇧Z', description: 'Redo', available: handlers.canRedo },
      { key: 'Ctrl+Y', mac: '⌘Y', description: 'Redo (alternative)', available: handlers.canRedo },
      { key: 'Ctrl+S', mac: '⌘S', description: 'Save manually', available: !!handlers.onSave },
      { key: 'Ctrl+B', mac: '⌘B', description: 'Create backup', available: !!handlers.onBackup },
    ]
  };
};

export default useKeyboardShortcuts;