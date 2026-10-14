// frontend/src/components/Layout.jsx
import React, { useState } from "react";
import MainHeader from "./MainHeader";
import SidebarMenu from "./SidebarMenu";

export default function Layout({
  children,
  showSearch = true,
  showBack = false,
  showDecorativeBackground = true,
  mainClassName = "",
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="relative min-h-screen w-full max-w-[100vw] overflow-x-hidden">
      {/* Fondo decorativo */}
      {showDecorativeBackground && (
        <div className="pointer-events-none fixed inset-0 z-0">
          <div
            className={[
              "absolute inset-0",
              "bg-[radial-gradient(1200px_600px_at_10%_10%,rgba(236,182,14,0.18),transparent_55%)]",
              "bg-[radial-gradient(900px_450px_at_90%_20%,rgba(59,130,246,0.12),transparent_55%)]",
            ].join(" ")}
          />
        </div>
      )}

      <aside
        className="
          hidden lg:flex flex-col
          fixed top-0 left-0 z-40
          h-screen w-64
          border-r border-border/40
          bg-[#0b1220]/95 backdrop-blur-md
        "
      >
        {/* Scroll SOLO del menú */}
        <div className="flex-1 min-h-0 overflow-y-auto sidebar-scroll">
          <SidebarMenu isOpen={true} onClose={() => setSidebarOpen(false)} />
        </div>
      </aside>

      {/* Drawer móvil */}
      <div className="lg:hidden">
        <SidebarMenu
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      </div>
      <div className="relative z-10 min-h-screen w-full max-w-[100vw] lg:pl-64 flex flex-col overflow-x-hidden">
        {/* Header sticky: se queda arriba al bajar con el scroll nativo */}
        <header className="sticky top-0 z-30 w-full bg-background/80 backdrop-blur-md border-b border-border/20">
          <MainHeader
            showSearch={showSearch}
            showBack={showBack}
            onMenuClick={() => setSidebarOpen(true)}
          />
        </header>

        <main className={`flex-1 px-4 md:px-8 py-6 min-w-0 max-w-full ${mainClassName}`}>
          {children}
        </main>
      </div>
    </div>
  );
}