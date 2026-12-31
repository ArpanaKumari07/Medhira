import { motion as Motion } from "framer-motion";

/* Fades and slides content in the first time it is scrolled into view. */
const Reveal = ({ children, delay = 0, className = "", as = "div" }) => {
  const Tag = Motion[as];

  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.55, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
