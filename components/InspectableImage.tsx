"use client";

import Image from "next/image";
import { useRef } from "react";

type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  className?: string;
  buttonClassName?: string;
  priority?: boolean;
};

/**
 * Keeps evidence images in the page layout while offering the original image in
 * a native modal. The button makes the inspection affordance available to
 * keyboard and touch users, and Escape closes the dialog without custom focus
 * management. The visible hover cue is drawn in CSS so the thumbnail stays
 * image-only at rest.
 */
export default function InspectableImage({
  src,
  alt,
  width,
  height,
  sizes,
  className,
  buttonClassName,
  priority = false,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        className={`pd-inspect${buttonClassName ? ` ${buttonClassName}` : ""}`}
        onClick={() => dialogRef.current?.showModal()}
        aria-label={`Open full-size image: ${alt}`}
      >
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={sizes}
          priority={priority}
          className={className}
        />
      </button>

      <dialog
        ref={dialogRef}
        className="pd-lightbox"
        aria-label={`Full-size view: ${alt}`}
        onClick={(event) => {
          if (event.currentTarget === event.target) event.currentTarget.close();
        }}
      >
        <button
          type="button"
          className="pd-lightbox-close"
          onClick={() => dialogRef.current?.close()}
        >
          Close
        </button>
        <div className="pd-lightbox-stage">
          <Image
            src={src}
            alt=""
            width={width}
            height={height}
            sizes="100vw"
            className="pd-lightbox-image"
          />
        </div>
      </dialog>
    </>
  );
}
