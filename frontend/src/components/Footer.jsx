import { Link } from "react-router-dom";
import { Instagram, Mail, Phone, MapPin } from "lucide-react";
import { LOGO_URL, INSTAGRAM, WHATSAPP, PHONE, ADDRESS } from "@/lib/api";

export const Footer = () => (
  <footer className="relative z-10 border-t border-gold/20 bg-navy-light" data-testid="footer">
    <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-16 grid md:grid-cols-4 gap-12">
      <div className="md:col-span-2">
        <div className="flex items-center gap-3 mb-5">
          <img src={LOGO_URL} alt="Motion Axis" className="h-12 w-12 object-contain rounded-full" />
          <span className="font-serif text-2xl tracking-wide">
            MOTION <span className="text-gold">AXIS</span> PHYSIO
          </span>
        </div>
        <p className="text-white/60 max-w-md leading-relaxed">
          Evidence-based physiotherapy care. Restore movement, relieve pain and rebuild
          strength with Dr. Ninoshka Mascarenhas (PT).
        </p>
        <a
          href={INSTAGRAM}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 mt-6 text-gold hover:text-gold-bright transition-colors"
          data-testid="footer-instagram"
        >
          <Instagram size={18} /> @motionaxis.physio
        </a>
      </div>

      <div>
        <h4 className="font-serif text-xl mb-4 text-gold">Explore</h4>
        <ul className="space-y-3 text-white/60">
          <li><Link to="/book" className="hover:text-gold transition-colors">Book Appointment</Link></li>
          <li><a href="/#services" className="hover:text-gold transition-colors">Services</a></li>
          <li><a href="/#about" className="hover:text-gold transition-colors">About</a></li>
          <li><Link to="/admin/login" className="hover:text-gold transition-colors">Clinic Login</Link></li>
        </ul>
      </div>

      <div>
        <h4 className="font-serif text-xl mb-4 text-gold">Reach Us</h4>
        <ul className="space-y-3 text-white/60">
          <li><a href={WHATSAPP} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-gold transition-colors" data-testid="footer-phone"><Phone size={16} className="text-gold" /> {PHONE}</a></li>
          <li className="flex items-center gap-2"><Mail size={16} className="text-gold" /> care@motionaxis.com</li>
          <li className="flex items-start gap-2"><MapPin size={16} className="text-gold mt-1" /> {ADDRESS}</li>
        </ul>
      </div>
    </div>
    <div className="border-t border-gold/10 py-6 text-center text-white/40 text-sm">
      © {new Date().getFullYear()} Motion Axis Physio. All rights reserved.
    </div>
  </footer>
);
