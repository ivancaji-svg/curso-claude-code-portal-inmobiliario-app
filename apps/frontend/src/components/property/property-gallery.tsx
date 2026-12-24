"use client";

import type { PropertyImage as PropertyImageData } from "@portal/shared/types/property";
import { type TouchEvent, useRef, useState } from "react";
import { PropertyImage } from "@/components/property/property-image";

const minimumSwipeDistance = 50;

const arrowClassName =
  "absolute top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-md bg-background text-foreground transition-colors hover:bg-primary hover:text-primary-foreground";

type PropertyGalleryProps = {
  images: PropertyImageData[];
  propertyTitle: string;
};

/** Empieza en la foto principal y permite recorrer las demás en su orden. */
export function PropertyGallery({
  images,
  propertyTitle,
}: PropertyGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(() =>
    Math.max(
      images.findIndex((image) => image.isPrimary),
      0,
    ),
  );
  const thumbnailsRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  if (images.length === 0) {
    return (
      <div className="h-48 overflow-hidden rounded-lg bg-muted">
        <PropertyImage url={null} alternativeText="" sizes="" />
      </div>
    );
  }

  const hasSeveralImages = images.length > 1;
  const previousIndex = (currentIndex - 1 + images.length) % images.length;
  const nextIndex = (currentIndex + 1) % images.length;

  function showImage(index: number) {
    setCurrentIndex(index);

    // Centra la miniatura sin desplazar la página.
    const list = thumbnailsRef.current;
    const thumbnail = list?.children[index];
    if (list && thumbnail instanceof HTMLElement) {
      list.scrollLeft =
        thumbnail.offsetLeft - (list.clientWidth - thumbnail.clientWidth) / 2;
      list.scrollTop =
        thumbnail.offsetTop - (list.clientHeight - thumbnail.clientHeight) / 2;
    }
  }

  function handleTouchStart({ touches }: TouchEvent) {
    // Con dos dedos se amplía la página, no se cambia de foto.
    touchStartRef.current =
      touches.length === 1
        ? { x: touches[0].clientX, y: touches[0].clientY }
        : null;
  }

  function handleTouchEnd({ changedTouches }: TouchEvent) {
    const touchStart = touchStartRef.current;
    touchStartRef.current = null;
    if (!touchStart || !hasSeveralImages) {
      return;
    }

    const horizontalDistance = changedTouches[0].clientX - touchStart.x;
    const verticalDistance = changedTouches[0].clientY - touchStart.y;
    if (
      Math.abs(horizontalDistance) >= minimumSwipeDistance &&
      Math.abs(horizontalDistance) > Math.abs(verticalDistance)
    ) {
      showImage(horizontalDistance < 0 ? nextIndex : previousIndex);
    }
  }

  return (
    <section
      aria-label="Galería de fotos"
      className={
        hasSeveralImages ? "grid gap-3 lg:grid-cols-[1fr_10rem]" : undefined
      }
    >
      <div
        className={`relative aspect-4/3 touch-pan-y touch-pinch-zoom overflow-hidden rounded-lg bg-muted sm:aspect-video ${hasSeveralImages ? "lg:aspect-2/1" : "lg:aspect-21/9"}`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchStartRef.current = null;
        }}
      >
        {images.map((image, index) => {
          const isCurrent = index === currentIndex;
          // Las vecinas se cargan por adelantado para cambiar sin espera.
          if (!isCurrent && index !== previousIndex && index !== nextIndex) {
            return null;
          }
          return (
            <div
              key={image.id}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 motion-safe:transition-opacity motion-safe:duration-300 ${isCurrent ? "" : "opacity-0"}`}
            >
              <PropertyImage
                url={image.url}
                alternativeText={
                  hasSeveralImages
                    ? `Foto ${index + 1} de ${propertyTitle}`
                    : `Foto de ${propertyTitle}`
                }
                sizes="(min-width: 1280px) 1232px, 100vw"
                preload={image.isPrimary}
              />
            </div>
          );
        })}
        {hasSeveralImages ? (
          <>
            <button
              type="button"
              aria-label="Foto anterior"
              className={`left-3 ${arrowClassName}`}
              onClick={() => showImage(previousIndex)}
            >
              <ArrowIcon path="M15 5l-7 7 7 7" />
            </button>
            <button
              type="button"
              aria-label="Foto siguiente"
              className={`right-3 ${arrowClassName}`}
              onClick={() => showImage(nextIndex)}
            >
              <ArrowIcon path="M9 5l7 7-7 7" />
            </button>
            <p
              aria-live="polite"
              className="absolute bottom-0 left-0 rounded-tr-lg bg-background px-3 py-1.5 text-sm font-medium tabular-nums"
            >
              Foto {currentIndex + 1} de {images.length}
            </p>
          </>
        ) : null}
      </div>
      {hasSeveralImages ? (
        // En escritorio la columna toma la altura de la foto y se desplaza.
        <div className="relative min-w-0">
          <div
            ref={thumbnailsRef}
            role="group"
            aria-label="Miniaturas"
            className="relative flex gap-2 overflow-auto overscroll-x-contain p-1 motion-safe:scroll-smooth lg:absolute lg:inset-0 lg:flex-col"
          >
            {images.map((image, index) => (
              <button
                key={image.id}
                type="button"
                aria-label={`Ver foto ${index + 1}`}
                aria-current={index === currentIndex}
                className="relative aspect-4/3 w-24 shrink-0 overflow-hidden rounded-md bg-muted opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-foreground aria-current:opacity-100 aria-current:ring-2 aria-current:ring-primary sm:w-32 lg:w-full"
                onClick={() => showImage(index)}
              >
                <PropertyImage url={image.url} alternativeText="" sizes="160px" />
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

function ArrowIcon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}
