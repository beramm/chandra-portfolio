"use client";

import { motion, useReducedMotion } from "framer-motion";

type Props = {
  children: React.ReactNode;
  delay?: number;
  className?: string;
};

/**
 * Reveal, but as the list item itself.
 *
 * `Reveal` wraps its children in an extra <motion.div>, which would sit between
 * `.flow` and `.flow-item` and collapse the row's grid. This animates the
 * <li> directly so `.flow-item`'s `grid-template-columns: 32px 1fr` survives.
 */
export default function RevealItem({ children, delay = 0, className }: Props) {
  const reduced = useReducedMotion();

  return (
    <motion.li
      className={className}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
    >
      {children}
    </motion.li>
  );
}
