import { motion } from "framer-motion";

// A slim spine-scan divider that echoes the loader motif: a horizontal row of
// vertebra "discs" along a gold hairline, with a light pulse sweeping across
// when the divider scrolls into view.
export const SpineDivider = ({ count = 21 }) => {
  const discs = Array.from({ length: count });
  return (
    <div
      className="relative z-10 w-full flex items-center justify-center py-3 overflow-hidden"
      data-testid="spine-divider"
      aria-hidden="true"
    >
      {/* baseline hairline */}
      <div className="absolute left-0 right-0 top-1/2 h-px bg-gold/12" />

      <div className="relative flex items-center gap-2 sm:gap-3 px-6">
        {discs.map((_, i) => {
          const mid = (count - 1) / 2;
          const dist = Math.abs(i - mid) / mid; // 0 center -> 1 edges
          const h = 14 - dist * 8; // taller in the middle (spine curve)
          return (
            <motion.span
              key={i}
              className="block rounded-full bg-gold"
              style={{ width: 3, height: h }}
              initial={{ opacity: 0.18, scaleY: 0.7 }}
              whileInView={{
                opacity: [0.18, 1, 0.35],
                scaleY: [0.7, 1.15, 1],
              }}
              viewport={{ once: false, margin: "-40px" }}
              transition={{
                duration: 0.9,
                delay: i * 0.035,
                ease: "easeOut",
              }}
            />
          );
        })}
      </div>
    </div>
  );
};
