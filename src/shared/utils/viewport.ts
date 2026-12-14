import { RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

/** Minimum gap kept between a floating panel and the viewport edge. */
export const VIEWPORT_PADDING = 10;

/** A point in viewport coordinates. */
export interface Point {
    x: number;
    y: number;
}

/** An element size in pixels. */
export interface Size {
    width: number;
    height: number;
}

/**
 * Clamps a top-left point so the whole box stays inside the viewport.
 * Pins to the padding edge when the box is larger than the viewport.
 */
export function clampToViewport(size: Size, point: Point, padding: number = VIEWPORT_PADDING): Point {
    const maxX = window.innerWidth - size.width - padding;
    const maxY = window.innerHeight - size.height - padding;
    return {
        x: Math.min(Math.max(point.x, padding), Math.max(padding, maxX)),
        y: Math.min(Math.max(point.y, padding), Math.max(padding, maxY)),
    };
}

/**
 * Positions a floating panel from its measured size instead of a hardcoded guess.
 *
 * The caller derives a top-left point from the real element size, then the point is clamped
 * into the viewport. Correction happens in a layout effect, so the first painted frame is
 * already final. Re-measurement is driven by the anchor and by a resize observer, so ordinary
 * re-renders never force a layout.
 */
export function useViewportClampedPosition<T extends HTMLElement>(
    ref: RefObject<T | null>,
    anchorKey: string,
    place: (size: Size) => Point,
): Point {
    const placeRef = useRef(place);
    placeRef.current = place;

    const [position, setPosition] = useState<Point>({ x: 0, y: 0 });

    const measure = useCallback(() => {
        const element = ref.current;
        if (!element) return;

        const size: Size = { width: element.offsetWidth, height: element.offsetHeight };
        const next = clampToViewport(size, placeRef.current(size));

        setPosition((prev) => (prev.x === next.x && prev.y === next.y ? prev : next));
    }, [ref]);

    useLayoutEffect(() => {
        measure();
    }, [measure, anchorKey]);

    useEffect(() => {
        const element = ref.current;
        if (!element || typeof ResizeObserver === 'undefined') return;

        const observer = new ResizeObserver(() => measure());
        observer.observe(element);

        return () => observer.disconnect();
    }, [ref, measure]);

    return position;
}