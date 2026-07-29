import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Lenis from "lenis";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/context/AuthContext";
import { Loader } from "@/components/Loader";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import Home from "@/pages/Home";
import Booking from "@/pages/Booking";
import AdminLogin from "@/pages/AdminLogin";
import AdminDashboard from "@/pages/AdminDashboard";
import "@/App.css";

function SmoothScroll() {
  const location = useLocation();
  useEffect(() => {
    // Disable Lenis inside admin (data-dense) area
    if (location.pathname.startsWith("/admin")) return;
    let lenis;
    let raf;
    try {
      lenis = new Lenis({ duration: 1.1, smoothWheel: true });
      const loop = (t) => {
        lenis.raf(t);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    } catch (e) {
      // Smooth scroll is a progressive enhancement — never let it crash the app.
      console.warn("Lenis smooth scroll disabled:", e);
    }
    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (lenis) {
        try {
          lenis.destroy();
        } catch (e) {
          /* noop */
        }
      }
    };
  }, [location.pathname]);
  return null;
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    try {
      window.scrollTo(0, 0);
    } catch (e) {
      /* noop */
    }
  }, [pathname]);
  return null;
}

function App() {
  const [booting, setBooting] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Start fade shortly before hard unmount. Unmount is guaranteed by the
    // timeout regardless of any animation state (reduced-motion, backgrounded
    // tab, etc.) so the overlay can never get stuck on screen.
    const tFade = setTimeout(() => setFadeOut(true), 2200);
    const tHide = setTimeout(() => setBooting(false), 2700);
    return () => {
      clearTimeout(tFade);
      clearTimeout(tHide);
    };
  }, []);

  return (
    <div className="App bg-navy min-h-screen bg-noise">
      <ErrorBoundary>
        {booting && <Loader fadeOut={fadeOut} />}
        <BrowserRouter>
          <AuthProvider>
            <SmoothScroll />
            <ScrollTop />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/book" element={<Booking />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
            <Toaster position="top-center" theme="dark" richColors />
          </AuthProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </div>
  );
}

export default App;
