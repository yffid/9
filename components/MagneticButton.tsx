'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  type?: 'button' | 'submit';
  strength?: number;
  ariaLabel?: string;
}

export function MagneticButton({
  children,
  className = '',
  onClick,
  href,
  target,
  rel,
  type = 'button',
  strength = 0.22,
  ariaLabel,
}: MagneticButtonProps) {
  const elRef = useRef<HTMLButtonElement | HTMLAnchorElement | null>(null);

  useEffect(() => {
    const node = elRef.current;
    if (!node) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handleMove = (e: Event) => {
      const mouseEvent = e as MouseEvent;
      const rect = node.getBoundingClientRect();
      const dx = (mouseEvent.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (mouseEvent.clientY - (rect.top + rect.height / 2)) * strength;
      gsap.to(node, {
        x: dx,
        y: dy,
        duration: 0.18,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const handleLeave = () => {
      gsap.to(node, {
        x: 0,
        y: 0,
        duration: 0.25,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    node.addEventListener('mousemove', handleMove);
    node.addEventListener('mouseleave', handleLeave);
    return () => {
      node.removeEventListener('mousemove', handleMove);
      node.removeEventListener('mouseleave', handleLeave);
    };
  }, [strength]);

  if (href) {
    return (
      <a
        ref={elRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={elRef as React.RefObject<HTMLButtonElement>}
      type={type}
      onClick={onClick}
      aria-label={ariaLabel}
      className={className}
    >
      {children}
    </button>
  );
}
