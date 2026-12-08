import type { Metadata, Viewport } from "next";
import { Jost, Marcellus } from "next/font/google";
import Script from "next/script";
import { AppShell } from "@/components/layout/app-shell";
import "./globals.css";

// The hotel's own typefaces (vasidhermi.com), self-hosted by Next.js.
const jost = Jost({ subsets: ["latin", "latin-ext"], variable: "--font-jost" });
const marcellus = Marcellus({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-marcellus" });

export const metadata: Metadata = {
  title: { default: "VASI", template: "%s · VASI" },
  description: "Internal management system for VASI Hotel — interactive demo.",
  applicationName: "VASI",
  appleWebApp: { capable: true, title: "VASI", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  // A private demonstration: ask search engines not to list it.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Draw under the notch / home indicator; the UI pads with env(safe-area-inset-*).
  viewportFit: "cover",
  // Android Chrome: resize the layout (not just the visual viewport) for the keyboard.
  interactiveWidget: "resizes-content",
  themeColor: "#14171a",
};

/**
 * Boot diagnostics. Runs before React. If the app has not reported ready after
 * 8 seconds it reveals the panel below with any captured script errors. It
 * never hides the loader or fakes readiness — it only explains what it sees.
 */
const BOOT_SCRIPT = `
(function () {
  var errors = [];
  window.__vasiErrors = errors;
  window.addEventListener('error', function (e) {
    errors.push((e.message || 'Script error') + (e.filename ? ' (' + e.filename.split('/').pop() + ')' : ''));
  });
  window.addEventListener('unhandledrejection', function (e) {
    errors.push('Unhandled promise: ' + (e.reason && e.reason.message ? e.reason.message : String(e.reason)));
  });
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.id === 'boot-clear') {
      try { localStorage.removeItem('vasi-demo-state'); } catch (x) {}
      location.reload();
    }
  });
  setTimeout(function () {
    if (window.__vasiReady) return;
    var box = document.getElementById('boot-help');
    if (!box) return;
    box.hidden = false;
    var out = document.getElementById('boot-errors');
    if (out) out.textContent = errors.length ? errors.join('\\n') : 'No script errors were captured. The scripts may not have loaded or run.';
    var env = document.getElementById('boot-env');
    if (env) env.textContent = location.origin + ' · ' + navigator.userAgent;
  }, 8000);
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jost.variable} ${marcellus.variable}`}>
      <body>
        <Script id="vasi-boot-diagnostics" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <noscript>
          <p style={{ padding: 16 }}>VASI needs JavaScript. Please enable it in your browser settings.</p>
        </noscript>
        <AppShell>{children}</AppShell>
        <div
          id="boot-help"
          hidden
          style={{ position: "fixed", inset: "auto 0 0 0", zIndex: 100, background: "#fff", borderTop: "2px solid #a63d29", padding: 16, fontSize: 14 }}
        >
          <strong>VASI could not finish starting.</strong>
          {process.env.NODE_ENV === "production" ? (
            <p>Please reload the page. If it keeps happening, clear the saved demo data below.</p>
          ) : (
            <p>
              If you opened this from a phone, use your computer’s Wi‑Fi address (for example
              http://192.168.x.x:3000), not “localhost”, and make sure both devices are on the same network.
              See the README, section “Open on a phone”.
            </p>
          )}
          <pre id="boot-errors" style={{ whiteSpace: "pre-wrap", fontSize: 12 }} />
          <p id="boot-env" style={{ fontSize: 11, color: "#53544d", wordBreak: "break-all" }} />
          <p>
            <a href="" style={{ marginRight: 16 }}>Reload</a>
            <a id="boot-clear" href="#" role="button">Clear saved data and reload</a>
          </p>
        </div>
      </body>
    </html>
  );
}
