import React from 'react';
import { TerminalSquare } from 'lucide-react';
import { PulseProvider, usePulse } from './context/PulseContext';
import MobileFrame from './components/layout/MobileFrame';
import SwiggyHeader from './components/layout/SwiggyHeader';
import BottomNav from './components/layout/BottomNav';
import StickyCartBar from './components/layout/StickyCartBar';
import McpInspectorPanel from './components/inspector/McpInspectorPanel';
import HomeView from './views/HomeView';
import InstamartView from './views/InstamartView';
import DineoutScenesView from './views/DineoutScenesView';
import PodsTrackerView from './views/PodsTrackerView';
import GravyGuardSheet from './components/sheets/GravyGuardSheet';
import CartCheckoutSheet from './components/sheets/CartCheckoutSheet';
import DeadlineScreenSheet from './components/sheets/DeadlineScreenSheet';
import OffPeakFallbackSheet from './components/sheets/OffPeakFallbackSheet';
import MessQrSheet from './components/sheets/MessQrSheet';
import PhotoDropSheet from './components/sheets/PhotoDropSheet';
import GateMapSheet from './components/sheets/GateMapSheet';
import ZeroUploadIdSheet from './components/sheets/ZeroUploadIdSheet';
import RestaurantMenuSheet from './components/sheets/RestaurantMenuSheet';
import SwiggyLoginModal from './components/sheets/SwiggyLoginModal';
import { SwiggySplash, SwiggyTopProgressBar } from './components/common/SwiggyLoader';

function PulseWorkspace() {
  const {
    activeTab,
    activeSheet,
    setActiveSheet,
    inspectorOpen,
    setInspectorOpen,
    showSplash,
    dismissSplash,
    isHydrating,
    loginOpen,
    closeLogin,
    isLoggedIn
  } = usePulse();

  const renderView = () => {
    switch (activeTab) {
      case 'instamart':
        return <InstamartView />;
      case 'dineout':
        return <DineoutScenesView />;
      case 'pods':
        return <PodsTrackerView />;
      case 'home':
      default:
        return <HomeView />;
    }
  };

  const renderSheet = () => {
    if (!activeSheet) return null;
    const close = () => setActiveSheet(null);
    switch (activeSheet.type) {
      case 'gravy-guard':
        return <GravyGuardSheet item={activeSheet.payload?.item} onClose={close} />;
      case 'cart':
        return <CartCheckoutSheet onClose={close} />;
      case 'deadline':
        return <DeadlineScreenSheet payload={activeSheet.payload} onClose={close} />;
      case 'off-peak':
        return <OffPeakFallbackSheet onClose={close} />;
      case 'mess-qr':
        return <MessQrSheet onClose={close} />;
      case 'photo-drop':
        return <PhotoDropSheet onClose={close} />;
      case 'gate-map':
        return <GateMapSheet onClose={close} />;
      case 'id-verify':
        return <ZeroUploadIdSheet onClose={close} />;
      case 'restaurant-menu':
        return <RestaurantMenuSheet restaurant={activeSheet.payload?.restaurant} onClose={close} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen w-full bg-swiggy-surface flex">
      <SwiggySplash visible={showSplash} onDone={dismissSplash} />
      <SwiggyTopProgressBar active={isHydrating} />
      <SwiggyLoginModal
        open={!showSplash && loginOpen}
        isFirstVisit={!isLoggedIn}
        onClose={closeLogin}
      />

      {/* Left: Full-width responsive Swiggy Pulse desktop web application */}
      <MobileFrame overlay={renderSheet()}>
        <SwiggyHeader />

        <div className="flex-1 flex min-w-0">
          {/* Main scrollable spacious Swiggy feed */}
          <main className="flex-1 min-w-0 bg-swiggy-surface/40 px-4 lg:px-7 py-5 lg:py-6 pb-24">
            <div className="w-full max-w-[1140px] mx-auto">{renderView()}</div>
          </main>
        </div>

        {/* Floating Swiggy Green Sticky Cart Bar (visible on all screen sizes when cart > 0) */}
        <StickyCartBar />
        <BottomNav />
      </MobileFrame>

      {/* Right: Docked collapsible Swiggy MCP Live Inspector */}
      {inspectorOpen && (
        <div className="hidden lg:block sticky top-0 h-screen shrink-0 z-40">
          <McpInspectorPanel />
        </div>
      )}

      {/* Floating reopen pill when Inspector is collapsed on desktop */}
      {!inspectorOpen && (
        <button
          onClick={() => setInspectorOpen(true)}
          className="hidden lg:flex fixed right-6 bottom-6 items-center gap-2 px-4 py-2.5 rounded-2xl bg-swiggy-charcoal text-white font-display font-bold text-[12.5px] shadow-swiggy-float hover:bg-swiggy-orange transition-colors z-40"
        >
          <TerminalSquare className="w-4 h-4" />
          Open MCP Live Inspector
        </button>
      )}

      {/* Mobile Drawer Inspector */}
      {inspectorOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-swiggy-charcoal/70 backdrop-blur-[2px] flex flex-col justify-end p-2">
          <div className="h-[88vh] w-full rounded-2xl overflow-hidden">
            <McpInspectorPanel />
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <PulseProvider>
      <PulseWorkspace />
    </PulseProvider>
  );
}
