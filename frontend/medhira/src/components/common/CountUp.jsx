import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "framer-motion";

/* Counts up to a number by writing to the DOM, so React doesn't re-render each frame. */
const CountUp = ({ value, suffix = "" }) => {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      ref.current.textContent = `${value}${suffix}`;
      return;
    }
    const controls = animate(0, value, {
      duration: 0.9,
      ease: "easeOut",
      onUpdate: (n) => {
        if (ref.current) ref.current.textContent = `${Math.round(n)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [value, suffix, reduced]);

  return (
    <>
      <span ref={ref} aria-hidden="true">0{suffix}</span>
      <span className="sr-only">{value}{suffix}</span>
    </>
  );
};

export default CountUp;
