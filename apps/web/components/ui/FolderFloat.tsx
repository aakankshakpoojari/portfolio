'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';

export interface FolderFloatItemObject {
  id?: string | number;
  label: string;
  imageUrl?: string;
  subtitle?: string;
}

export type FolderFloatItem = string | FolderFloatItemObject;

export interface FolderFloatProps {
  items: FolderFloatItem[];
  label?: string;
  sublabel?: string;
  trigger?: 'hover' | 'click';
  closeOnSelect?: boolean;
  physics?: boolean;
  drift?: number;
  onSelect?: (value: FolderFloatItem, index: number) => void;
  folderColor?: string;
  frontColor?: string;
  paperColor?: string;
  itemColor?: string;
  itemTextColor?: string;
  labelColor?: string;
  width?: number;
  height?: number;
  radius?: number;
  spread?: number;
  lift?: number;
  tilt?: number;
  flapAngle?: number;
  restAngle?: number;
  openDuration?: number;
  stagger?: number;
  bounce?: number;
  className?: string;
}

export function FolderFloat({
  items,
  label,
  sublabel,
  trigger = 'hover',
  closeOnSelect = true,
  physics = true,
  drift = 0.5,
  onSelect,
  folderColor = '#3f3f46',
  frontColor = '#52525b',
  paperColor = '#f5f5f5',
  itemColor = '#ffffff',
  itemTextColor = '#18181b',
  labelColor = '#f5f5f5',
  width = 200,
  height = 148,
  radius = 14,
  spread = 180,
  lift = 26,
  tilt = 8,
  flapAngle = 34,
  restAngle = 16,
  openDuration = 520,
  stagger = 45,
  bounce = 0.3,
  className = '',
}: FolderFloatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const rootRef = useRef<HTMLDivElement>(null);

  const normalizedItems = useMemo<FolderFloatItemObject[]>(() => {
    return items.map((item) =>
      typeof item === 'string' ? { label: item } : item
    );
  }, [items]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!physics || !isOpen || !rootRef.current) return;
      const rect = rootRef.current.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1 to 1
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1 to 1
      setMouseOffset({
        x: nx * 16 * drift,
        y: ny * 10 * drift,
      });
    },
    [physics, isOpen, drift]
  );

  const handleMouseLeave = useCallback(() => {
    setMouseOffset({ x: 0, y: 0 });
    setHoveredIdx(null);
    if (trigger === 'hover') {
      setIsOpen(false);
    }
  }, [trigger]);

  // Close when clicking outside in click mode
  useEffect(() => {
    if (trigger !== 'click' || !isOpen) return;
    const onDocDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDocDown);
    return () => document.removeEventListener('pointerdown', onDocDown);
  }, [trigger, isOpen]);

  const springCurve = useMemo(() => {
    // Map bounce (0..1) to cubic-bezier overshoot
    const overshoot = 1 + bounce * 1.45;
    return `cubic-bezier(0.22, ${overshoot.toFixed(2)}, 0.36, 1)`;
  }, [bounce]);

  const count = normalizedItems.length;
  const tabWidth = Math.round(width * 0.42);
  const tabHeight = Math.round(height * 0.14);

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => {
        if (trigger === 'hover') setIsOpen(true);
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => {
        if (trigger === 'click') setIsOpen((prev) => !prev);
      }}
      className={`relative inline-flex flex-col items-center select-none ${
        trigger === 'click' ? 'cursor-pointer' : ''
      } ${className}`}
      style={{
        width: `${width}px`,
        paddingTop: `${lift + 68}px`,
      }}
    >
      {/* Folder Stage */}
      <div
        className="relative"
        style={{
          width: `${width}px`,
          height: `${height}px`,
          perspective: '900px',
        }}
      >
        {/* Back Folder Tab */}
        <div
          className="absolute left-0"
          style={{
            top: `-${tabHeight - 4}px`,
            width: `${tabWidth}px`,
            height: `${tabHeight + 6}px`,
            backgroundColor: folderColor,
            borderTopLeftRadius: `${Math.max(6, radius - 4)}px`,
            borderTopRightRadius: `${Math.max(8, radius - 2)}px`,
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14)',
          }}
        />

        {/* Back Folder Pocket */}
        <div
          className="absolute inset-0 shadow-xl"
          style={{
            backgroundColor: folderColor,
            borderRadius: `${radius}px`,
            borderTopLeftRadius: '4px',
            boxShadow:
              '0 18px 36px -14px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255,255,255,0.12)',
          }}
        />

        {/* Inner Paper Sheet */}
        <div
          className="absolute left-2.5 right-2.5 top-2 bottom-2 pointer-events-none"
          style={{
            backgroundColor: paperColor,
            borderRadius: `${Math.max(6, radius - 4)}px`,
            opacity: 0.92,
            transform: isOpen ? 'translateY(-10px)' : 'translateY(0px)',
            transition: `transform ${openDuration}ms ${springCurve}`,
          }}
        />

        {/* Floating Skill Logo Cards */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {normalizedItems.map((item, idx) => {
            const centerIndex = (count - 1) / 2;
            const rel = count > 1 ? idx - centerIndex : 0;
            const norm = count > 1 ? rel / Math.max(centerIndex, 1) : 0; // -1..1

            // Fan spread, arc lift, and tilt when open
            const openX = norm * (spread * 0.62) + mouseOffset.x * (0.7 + Math.abs(norm) * 0.4);
            const arcLift = Math.cos(norm * (Math.PI / 2.6)) * 22;
            const openY = -(height * 0.58 + lift + arcLift) + mouseOffset.y * 0.6;
            const openRotate = rel * tilt + mouseOffset.x * 0.25;

            const isItemHovered = hoveredIdx === idx;
            const cardSize = count > 5 ? 54 : 62;

            return (
              <button
                key={item.id ?? `${item.label}-${idx}`}
                type="button"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect?.(items[idx], idx);
                  if (closeOnSelect) setIsOpen(false);
                }}
                title={item.label}
                className="pointer-events-auto absolute flex flex-col items-center justify-center shadow-lg border border-black/10 cursor-pointer group"
                style={{
                  width: `${cardSize}px`,
                  height: `${cardSize}px`,
                  borderRadius: `${Math.max(10, radius - 2)}px`,
                  backgroundColor: itemColor,
                  color: itemTextColor,
                  zIndex: isItemHovered ? 40 : 10 + idx,
                  opacity: isOpen ? 1 : 0,
                  transform: isOpen
                    ? `translate3d(${openX}px, ${openY}px, 0) rotate(${openRotate}deg) scale(${
                        isItemHovered ? 1.18 : 1
                      })`
                    : `translate3d(${rel * 4}px, ${-4}px, 0) rotate(${rel * 2}deg) scale(0.75)`,
                  transition: `transform ${openDuration}ms ${springCurve} ${
                    isOpen ? idx * stagger : 0
                  }ms, opacity ${Math.round(openDuration * 0.55)}ms ease ${
                    isOpen ? idx * stagger : 0
                  }ms`,
                }}
              >
                {item.imageUrl ? (
                  <div className="relative w-[64%] h-[64%]">
                    <Image
                      src={item.imageUrl}
                      alt={item.label}
                      fill
                      unoptimized
                      className="object-contain drop-shadow-sm"
                    />
                  </div>
                ) : (
                  <span className="text-[11px] font-bold px-1.5 text-center leading-tight line-clamp-2">
                    {item.label}
                  </span>
                )}

                {/* Floating Name Pill on Hover */}
                <span
                  className={`absolute -bottom-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold whitespace-nowrap bg-[#032306] text-white shadow-md transition-all duration-150 pointer-events-none ${
                    isItemHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Front Folder Flap */}
        <div
          className="absolute inset-x-0 bottom-0 flex flex-col justify-end p-4 pointer-events-none"
          style={{
            height: `${Math.round(height * 0.86)}px`,
            backgroundColor: frontColor,
            borderRadius: `${radius}px`,
            transformOrigin: 'bottom center',
            transform: isOpen
              ? `rotateX(-${flapAngle}deg) scaleY(0.96)`
              : `rotateX(-${restAngle}deg)`,
            transition: `transform ${openDuration}ms ${springCurve}`,
            boxShadow:
              '0 14px 28px -10px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.22)',
            zIndex: 25,
          }}
        >
          {/* Subtle Folder Lip Highlight */}
          <div className="w-8 h-1 rounded-full bg-white/25 mb-auto mx-auto" />

          {label && (
            <div style={{ color: labelColor }}>
              <p className="text-sm font-bold tracking-tight leading-tight truncate">
                {label}
              </p>
              {sublabel && (
                <p className="text-[11px] font-mono opacity-75 mt-0.5 truncate">
                  {sublabel}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default FolderFloat;
