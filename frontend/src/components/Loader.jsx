import { motion } from "framer-motion";

// A premium physiotherapy-themed loader: an animated spinal column being
// "scanned" (vertebrae light up in a wave), wrapped by a rotating range-of-motion
// ring — evoking a clinical movement assessment.

const VERTEBRAE = Array.from({ length: 9 });

export const Loader = ({ fadeOut = false }) => {
  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-navy transition-opacity duration-500 ease-in-out ${
        fadeOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      data-testid="site-loader"
    >
      <div className="relative flex items-center justify-center" style={{ width: 220, height: 300 }}>
        {/* Rotating range-of-motion ring (exercise rotation) */}
        <motion.svg
          width="220" height="220" viewBox="0 0 220 220"
          className="absolute"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, ease: "linear", repeat: Infinity }}
        >
          <circle cx="110" cy="110" r="96" fill="none" stroke="#C9A24B" strokeOpacity="0.18" strokeWidth="1" />
          <circle
            cx="110" cy="110" r="96" fill="none" stroke="#C9A24B" strokeWidth="2"
            strokeLinecap="round" strokeDasharray="4 30"
          />
        </motion.svg>

        {/* Counter-rotating inner arc for depth */}
        <motion.svg
          width="180" height="180" viewBox="0 0 180 180"
          className="absolute"
          animate={{ rotate: -360 }}
          transition={{ duration: 12, ease: "linear", repeat: Infinity }}
        >
          <path d="M 90 12 A 78 78 0 0 1 168 90" fill="none" stroke="#D4AF37" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
        </motion.svg>

        {/* Spine */}
        <svg width="120" height="270" viewBox="0 0 120 270" className="relative">
          <defs>
            <linearGradient id="scan" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D4AF37" stopOpacity="0" />
              <stop offset="50%" stopColor="#D4AF37" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
            </linearGradient>
          </defs>

          {VERTEBRAE.map((_, i) => {
            const y = 24 + i * 27;
            const x = 60 + Math.sin(i * 0.55) * 12;
            const w = 40 - i * 1.6;
            return (
              <g key={i}>
                {/* disc line above */}
                {i > 0 && (
                  <line
                    x1={x - w / 2 + 4} y1={y - 13} x2={x + w / 2 - 4} y2={y - 13}
                    stroke="#C9A24B" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round"
                  />
                )}
                {/* vertebra */}
                <motion.rect
                  x={x - w / 2} y={y - 9} width={w} height={16} rx={7}
                  fill="#C9A24B"
                  stroke="#D4AF37" strokeWidth="1"
                  initial={{ opacity: 0.16 }}
                  animate={{ opacity: [0.16, 1, 0.16], scale: [1, 1.06, 1] }}
                  style={{ transformOrigin: `${x}px ${y}px` }}
                  transition={{ duration: 1.6, delay: i * 0.13, repeat: Infinity, ease: "easeInOut" }}
                />
              </g>
            );
          })}

          {/* sweeping scan bar */}
          <motion.rect
            x="6" width="108" height="40" fill="url(#scan)" rx="6"
            initial={{ y: 6 }}
            animate={{ y: [6, 224, 6] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          />
        </svg>
      </div>

      {/* Wordmark + progress */}
      <motion.div
        className="mt-4 text-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}
      >
        <div className="font-serif text-2xl tracking-[0.15em]">
          MOTION <span className="text-gold">AXIS</span> PHYSIO
        </div>
        <div className="text-white/40 text-[10px] tracking-[0.35em] uppercase mt-1">
          Restore · Relieve · Rebuild
        </div>
        <div className="mt-5 h-px w-40 mx-auto bg-gold/15 overflow-hidden rounded-full">
          <motion.div
            className="h-full bg-gold"
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      </motion.div>
    </div>
  );
};
