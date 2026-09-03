"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

// Transform-only (no opacity fade): the hero heading/tagline is the page's
// LCP element, and an opacity-0 start delays the recorded paint until the
// animation ends.
const item: Variants = {
  hidden: { y: 24 },
  show: { y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export default function Hero() {
  const reduced = useReducedMotion();

  return (
    <motion.section
      variants={reduced ? undefined : container}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-5xl px-4 pb-16 pt-24 sm:pt-32"
    >
      <motion.p variants={item} className="text-sm text-accent">
        Hi, I&apos;m
      </motion.p>
      <motion.h1
        variants={item}
        className="mt-2 font-heading text-4xl font-bold tracking-tight sm:text-6xl"
      >
        Bram Raiskay Chandra
      </motion.h1>
      <motion.p
        variants={item}
        className="mt-4 max-w-xl text-lg text-muted-foreground"
      >
        TensorFlow Developer certified AI Engineer building LLM-powered
        products, real-time Gemini systems, deep learning for computer vision,
        and full-stack apps on Google Cloud.
      </motion.p>
      <motion.div variants={item} className="mt-8">
        <Link
          href="/projects"
          className="inline-block rounded bg-accent px-6 py-3 text-sm font-medium text-on-accent transition-opacity hover:opacity-90"
        >
          View projects
        </Link>
      </motion.div>
    </motion.section>
  );
}
