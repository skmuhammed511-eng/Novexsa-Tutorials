import { useState, useEffect } from 'react';
import { TRANSLATIONS, type LanguageCode } from './data/i18n';
import {
  DEFAULT_CATEGORIES,
  subscribeAppSettings,
  subscribeTutorials,
  type TutorialItem,
} from './lib/firebase';
import { usePWAInstall } from './hooks/usePWAInstall';
import { OnboardingScreen } from './components/OnboardingScreen';
import { UnlockChoiceScreen } from './components/UnlockChoiceScreen';
import { MainApp, type SavedPromptItem } from './components/MainApp';
import {
  ComingSoonModal,
  PinModal,
  NovexsaMailModal,
  GiftCodeModal,
  RequestTutorialModal,
  NotificationsDrawer,
  MenuDrawer,
  EditNameModal,
  SettingsModal,
  OwnerStudioModal,
} from './components/Modals';

type AppStep = 'onboarding' | 'unlock' | 'main';

interface PersistedState {
  step: AppStep;
  name: string;
  handle: string;
  countryCode: string;
  pinSet: boolean;
  pinLength: number;
  language: LanguageCode;
  alertsEnabled: boolean;
  referEnabled: boolean;
  livePaymentsAndAds: boolean;
  categories: string[];
  watchProgress: Record<string, number>;
  savedPrompts: SavedPromptItem[];
}

// Rotated key deletes the previously created local profile cleanly while keeping future One Device = One Account lock intact
const LEGACY_STORAGE_KEY = 'novexsa_tutorials_profile_v1';
const STORAGE_KEY = 'novexa_learn_profile_v2';

const DEFAULT_STATE: PersistedState = {
  step: 'onboarding',
  name: '',
  handle: '',
  countryCode: 'IN',
  pinSet: false,
  pinLength: 4,
  language: 'en',
  alertsEnabled: true,
  referEnabled: false,
  livePaymentsAndAds: false,
  categories: DEFAULT_CATEGORIES,
  watchProgress: {},
  savedPrompts: [],
};

function loadState(): PersistedState {
  try {
    // Delete the old profile the user asked to remove
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const validStep: AppStep =
      parsed.step === 'onboarding' || parsed.step === 'unlock' || parsed.step === 'main'
        ? parsed.step
        : 'onboarding';
    const validLang: LanguageCode =
      parsed.language === 'en' || parsed.language === 'bn' || parsed.language === 'hi'
        ? parsed.language
        : 'en';
    const validCategories = Array.isArray(parsed.categories)
      ? parsed.categories.map((c) => String(c).trim()).filter(Boolean)
      : DEFAULT_CATEGORIES;
    return {
      step: validStep,
      name: typeof parsed.name === 'string' ? parsed.name : '',
      handle: typeof parsed.handle === 'string' ? parsed.handle : '',
      countryCode: typeof parsed.countryCode === 'string' ? parsed.countryCode : 'IN',
      pinSet: Boolean(parsed.pinSet),
      pinLength:
        typeof parsed.pinLength === 'number' && parsed.pinLength >= 4 && parsed.pinLength <= 6
          ? parsed.pinLength
          : 4,
      language: validLang,
      alertsEnabled: typeof parsed.alertsEnabled === 'boolean' ? parsed.alertsEnabled : true,
      referEnabled: typeof parsed.referEnabled === 'boolean' ? parsed.referEnabled : false,
      livePaymentsAndAds:
        typeof parsed.livePaymentsAndAds === 'boolean' ? parsed.livePaymentsAndAds : false,
      categories: validCategories.length > 0 ? validCategories : DEFAULT_CATEGORIES,
      watchProgress:
        parsed.watchProgress && typeof parsed.watchProgress === 'object'
          ? parsed.watchProgress
          : {},
      savedPrompts: Array.isArray(parsed.savedPrompts) ? parsed.savedPrompts : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadState);
  const [tutorials, setTutorials] = useState<TutorialItem[]>([]);
  const [testViewerMode, setTestViewerMode] = useState(false);

  const { isInstalled, install } = usePWAInstall();

  // Modal & drawer states
  const [comingSoonOpen, setComingSoonOpen] = useState(false);
  const [comingSoonCustomBody, setComingSoonCustomBody] = useState<string | undefined>(undefined);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [novexsaModalOpen, setNovexsaModalOpen] = useState(false);
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editNameOpen, setEditNameOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [ownerStudioOpen, setOwnerStudioOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('dir', 'ltr');
    document.documentElement.setAttribute('lang', state.language);
  }, [state.language]);

  useEffect(() => {
    const unsubSettings = subscribeAppSettings((remote) => {
      setState((s) => ({
        ...s,
        referEnabled: remote.referAndEarnEnabled,
        livePaymentsAndAds: remote.livePaymentsAndAds,
        categories: remote.categories,
      }));
    });
    const unsubTutorials = subscribeTutorials((items) => {
      setTutorials(items);
    });
    return () => {
      unsubSettings();
      unsubTutorials();
    };
  }, []);

  const t = TRANSLATIONS[state.language];

  const openComingSoon = (customBody?: string) => {
    setComingSoonCustomBody(customBody);
    setComingSoonOpen(true);
  };

  const handleInstallApp = () => {
    void install();
  };

  const handleSavePrompt = (tutorialTitle: string, prompt: string) => {
    setState((s) => {
      const exists = s.savedPrompts.some((p) => p.prompt === prompt);
      if (exists) return s;
      const next: SavedPromptItem[] = [
        {
          id: `${Date.now()}`,
          tutorialTitle,
          prompt,
          savedAt: Date.now(),
        },
        ...s.savedPrompts,
      ];
      return { ...s, savedPrompts: next };
    });
  };

  const handleDeletePrompt = (id: string) => {
    setState((s) => ({
      ...s,
      savedPrompts: s.savedPrompts.filter((p) => p.id !== id),
    }));
  };

  const handleAdvanceProgress = (tutorialId: string) => {
    setState((s) => {
      const current = s.watchProgress[tutorialId] ?? 0;
      const nextVal = current >= 100 ? 100 : Math.min(100, current + 25);
      return {
        ...s,
        watchProgress: {
          ...s.watchProgress,
          [tutorialId]: nextVal,
        },
      };
    });
  };

  return (
    <div dir="ltr" className="app-shell">
      {state.step === 'onboarding' && (
        <OnboardingScreen
          t={t}
          name={state.name}
          handle={state.handle}
          countryCode={state.countryCode}
          pinSet={state.pinSet}
          pinLength={state.pinLength}
          onNameChange={(val) => setState((s) => ({ ...s, name: val }))}
          onHandleChange={(val) => setState((s) => ({ ...s, handle: val }))}
          onCountryChange={(val) => setState((s) => ({ ...s, countryCode: val }))}
          onOpenPinModal={() => setPinModalOpen(true)}
          onOpenNovexsaModal={() => setNovexsaModalOpen(true)}
          onGenerate={() => setState((s) => ({ ...s, step: 'unlock' }))}
        />
      )}

      {state.step === 'unlock' && (
        <UnlockChoiceScreen
          t={t}
          name={state.name}
          handle={state.handle}
          onTriggerComingSoon={() => openComingSoon()}
          onContinue={() => setState((s) => ({ ...s, step: 'main' }))}
          onBack={() => setState((s) => ({ ...s, step: 'onboarding' }))}
        />
      )}

      {state.step === 'main' && (
        <MainApp
          t={t}
          name={state.name}
          handle={state.handle}
          countryCode={state.countryCode}
          pinLength={state.pinLength}
          credits={0}
          referEnabled={state.referEnabled}
          livePaymentsAndAds={state.livePaymentsAndAds}
          testViewerMode={testViewerMode}
          isInstalled={isInstalled}
          categories={state.categories}
          tutorials={tutorials}
          watchProgress={state.watchProgress}
          savedPrompts={state.savedPrompts}
          onInstallApp={handleInstallApp}
          onSavePrompt={handleSavePrompt}
          onDeletePrompt={handleDeletePrompt}
          onAdvanceProgress={handleAdvanceProgress}
          onOpenGift={() => setGiftModalOpen(true)}
          onOpenNotifications={() => setNotificationsOpen(true)}
          onOpenMenu={() => setMenuOpen(true)}
          onOpenEditName={() => setEditNameOpen(true)}
          onOpenRequestTutorial={() => setRequestModalOpen(true)}
          onExitTestViewerMode={() => setTestViewerMode(false)}
          onTriggerComingSoon={openComingSoon}
        />
      )}

      <ComingSoonModal
        open={comingSoonOpen}
        t={t}
        customBody={comingSoonCustomBody}
        onClose={() => {
          setComingSoonOpen(false);
          setComingSoonCustomBody(undefined);
        }}
      />

      <PinModal
        open={pinModalOpen}
        t={t}
        language={state.language}
        onLanguageChange={(lang) => setState((s) => ({ ...s, language: lang }))}
        onApply={(len) => setState((s) => ({ ...s, pinSet: true, pinLength: len }))}
        onClose={() => setPinModalOpen(false)}
      />

      <NovexsaMailModal
        open={novexsaModalOpen}
        t={t}
        onAuthSuccess={() => {
          setState((s) => ({
            ...s,
            step: 'main',
            name: s.name || 'Owner',
            handle: s.handle || 'Owner',
            pinSet: true,
          }));
          setOwnerStudioOpen(true);
        }}
        onClose={() => setNovexsaModalOpen(false)}
      />

      <GiftCodeModal
        open={giftModalOpen}
        t={t}
        referEnabled={state.referEnabled}
        onClose={() => setGiftModalOpen(false)}
        onRedeem={(paused) => openComingSoon(paused ? t.referPausedMsg : undefined)}
      />

      <RequestTutorialModal
        open={requestModalOpen}
        t={t}
        categories={state.categories}
        userHandle={state.handle}
        onClose={() => setRequestModalOpen(false)}
      />

      <NotificationsDrawer
        open={notificationsOpen}
        t={t}
        onClose={() => setNotificationsOpen(false)}
      />

      <MenuDrawer
        open={menuOpen}
        t={t}
        name={state.name}
        handle={state.handle}
        countryCode={state.countryCode}
        language={state.language}
        testViewerMode={testViewerMode}
        isInstalled={isInstalled}
        onInstallApp={handleInstallApp}
        onLanguageChange={(lang) => setState((s) => ({ ...s, language: lang }))}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenOwnerStudio={() => setOwnerStudioOpen(true)}
        onExitTestViewerMode={() => setTestViewerMode(false)}
        onClose={() => setMenuOpen(false)}
      />

      <EditNameModal
        open={editNameOpen}
        t={t}
        currentName={state.name}
        onSave={(newName) => setState((s) => ({ ...s, name: newName }))}
        onClose={() => setEditNameOpen(false)}
      />

      <SettingsModal
        open={settingsOpen}
        t={t}
        alertsEnabled={state.alertsEnabled}
        onToggleAlerts={() => setState((s) => ({ ...s, alertsEnabled: !s.alertsEnabled }))}
        onClose={() => setSettingsOpen(false)}
      />

      <OwnerStudioModal
        open={ownerStudioOpen}
        t={t}
        referEnabled={state.referEnabled}
        livePaymentsAndAds={state.livePaymentsAndAds}
        testViewerMode={testViewerMode}
        categories={state.categories}
        onUpdateCategories={(next) => setState((s) => ({ ...s, categories: next }))}
        onToggleRefer={(next) => setState((s) => ({ ...s, referEnabled: next }))}
        onToggleLive={(next) => setState((s) => ({ ...s, livePaymentsAndAds: next }))}
        onToggleTestViewerMode={(next) => setTestViewerMode(next)}
        onClose={() => setOwnerStudioOpen(false)}
      />
    </div>
  );
}
