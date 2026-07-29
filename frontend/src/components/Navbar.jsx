import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { LOGO_URL } from "@/lib/api";

const links = [
  { label: "Home", to: "/#top" },
  { label: "Approach", to: "/#approach" },
  { label: "Services", to: "/#services" },
  { label: "About", to: "/#about" },
  { label: "Contact", to: "/#contact" },
];

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const goTo = (to) => {
    setOpen(false);
    const hash = to.split("#")[1];
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" }), 300);
    } else {
      document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,border-color,padding] duration-500 ${
        scrolled
          ? "bg-navy/70 backdrop-blur-xl border-b border-gold/20 py-3"
          : "bg-transparent py-5"
      }`}
      data-testid="navbar"
    >
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group" data-testid="nav-logo">
          <img src={LOGO_URL} alt="Motion Axis" className="h-11 w-11 object-contain" />
          <span className="block font-serif text-base sm:text-xl tracking-wide whitespace-nowrap">
            MOTION <span className="text-gold">AXIS</span> PHYSIO
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-9">
          {links.map((l) => (
            <button
              key={l.label}
              onClick={() => goTo(l.to)}
              className="text-sm tracking-wide text-white/75 hover:text-gold transition-colors duration-300"
              data-testid={`nav-${l.label.toLowerCase()}`}
            >
              {l.label}
            </button>
          ))}
          <button
            onClick={() => navigate("/book")}
            className="px-6 py-2.5 rounded-full bg-gold text-navy text-sm font-semibold hover:bg-gold-bright transition-colors duration-300"
            data-testid="nav-book-btn"
          >
            Book Appointment
          </button>
        </nav>

        <button
          className="md:hidden text-white p-2"
          onClick={() => setOpen(!open)}
          data-testid="nav-mobile-toggle"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          className="md:hidden overflow-hidden bg-navy/95 backdrop-blur-xl border-t border-gold/20 mt-3"
        >
          <div className="px-6 py-6 flex flex-col gap-5">
            {links.map((l) => (
              <button
                key={l.label}
                onClick={() => goTo(l.to)}
                className="text-left text-white/80 hover:text-gold transition-colors"
                data-testid={`nav-mobile-${l.label.toLowerCase()}`}
              >
                {l.label}
              </button>
            ))}
            <button
              onClick={() => { setOpen(false); navigate("/book"); }}
              className="mt-2 px-6 py-3 rounded-full bg-gold text-navy font-semibold"
              data-testid="nav-mobile-book-btn"
            >
              Book Appointment
            </button>
          </div>
        </motion.div>
      )}
    </motion.header>
  );
};
