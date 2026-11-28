/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { OfflineBanner } from './components/OfflineBanner';
import { HeroraProvider, useHerora } from './context/HeroraContext';
import { CircularEconomyPage } from './pages/CircularEconomyPage';
import { CompanionPage } from './pages/CompanionPage';
import { DashboardPage } from './pages/DashboardPage';
import { HerBusinessPage } from './pages/HerBusinessPage';
import { HerCarePage } from './pages/HerCarePage';
import { HerCyclePage } from './pages/HerCyclePage';
import { HerEmergencyPage } from './pages/HerEmergencyPage';
import { HerHealthPage } from './pages/HerHealthPage';
import { HerLearnPage } from './pages/HerLearnPage';
import { HerPharmacyPage } from './pages/HerPharmacyPage';
import { HerWashPage } from './pages/HerWashPage';
import { HomePage } from './pages/HomePage';
import { AboutPage, ContactHelpPage, PrivacySafetyPage } from './pages/InfoTrustPages';

const HeroraAppShell: React.FC = () => {
  const { activePage, mapsQuotaExceeded } = useHerora();

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage />;
      case 'about':
        return <AboutPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'hercycle':
        return <HerCyclePage />;
      case 'herlearn':
        return <HerLearnPage />;
      case 'hercare':
        return <HerCarePage />;
      case 'herpharmacy':
        return <HerPharmacyPage />;
      case 'herwash':
        return <HerWashPage />;
      case 'herhealth':
        return <HerHealthPage />;
      case 'heremergency':
        return <HerEmergencyPage />;
      case 'herbusiness':
        return <HerBusinessPage />;
      case 'circular':
        return <CircularEconomyPage />;
      case 'companion':
        return <CompanionPage />;
      case 'contact':
        return <ContactHelpPage />;
      case 'privacy':
        return <PrivacySafetyPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFBF9] text-[#1F1A24] font-sans antialiased">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <OfflineBanner />
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <CartDrawer />
    </div>
  );
};

export default function App() {
  return (
    <HeroraProvider>
      <HeroraAppShell />
    </HeroraProvider>
  );
}
