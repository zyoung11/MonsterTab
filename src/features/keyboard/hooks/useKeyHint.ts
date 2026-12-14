import { useCallback, useEffect, useMemo, useState } from 'react';
import { DockItem } from '@/shared/types';
import { KeyHintEntry } from '../types';

interface UseKeyHintOptions {
    items: DockItem[];
    keys: string;
    toggleKey: string;
    focusSearchKeyCode: string;
    switchSpaceKeyCode: string;
    disabled: boolean;
    onOpenItem: (item: DockItem) => void;
    onFocusSearch: () => void;
    onSwitchSpace: () => void;
}

interface KeyHintResult {
    isHintOpen: boolean;
    entries: KeyHintEntry[];
    closeHint: () => void;
}

export function useKeyHint({ items, keys, toggleKey, focusSearchKeyCode, switchSpaceKeyCode, disabled, onOpenItem, onFocusSearch, onSwitchSpace }: UseKeyHintOptions): KeyHintResult {
    const [isHintOpen, setIsHintOpen] = useState(false);

    const entries = useMemo<KeyHintEntry[]>(
        () => items.slice(0, keys.length).map((item, index) => ({ key: keys[index], item })),
        [items, keys]
    );

    const closeHint = useCallback(() => setIsHintOpen(false), []);

    useEffect(() => {
        if (disabled) setIsHintOpen(false);
    }, [disabled]);

    useEffect(() => {
        const isTyping = () => {
            const active = document.activeElement as HTMLElement | null;
            return !!active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable);
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
            if (disabled) return;

            const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

            if (isTyping() || document.querySelector('[data-modal="true"]')) {
                if (isHintOpen) setIsHintOpen(false);
                return;
            }

            if (key === toggleKey && toggleKey !== '') {
                event.preventDefault();
                setIsHintOpen((open) => !open);
                return;
            }

            if (!isHintOpen) return;

            if (key === 'Escape') {
                event.preventDefault();
                setIsHintOpen(false);
                return;
            }
            if (focusSearchKeyCode !== '' && key === focusSearchKeyCode) {
                event.preventDefault();
                setIsHintOpen(false);
                onFocusSearch();
                return;
            }
            if (switchSpaceKeyCode !== '' && key === switchSpaceKeyCode) {
                event.preventDefault();
                onSwitchSpace();
                return;
            }

            const entry = entries.find((candidate) => candidate.key === key);
            if (entry) {
                event.preventDefault();
                setIsHintOpen(false);
                onOpenItem(entry.item);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isHintOpen, entries, disabled, toggleKey, focusSearchKeyCode, switchSpaceKeyCode, onOpenItem, onFocusSearch, onSwitchSpace]);

    return { isHintOpen, entries, closeHint };
}
