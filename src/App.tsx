import { useState, useEffect } from 'react';
import { TRANSLATIONS, type LanguageCode } from './data/i18n';
import {
  DEFAULT_APP_SETTINGS,
  OWNER_EMAIL,
  subscribeAppSettings,
  subscribeTutorials,
  subscribeNotifications,
  subscribeGiftOffers,
  subscribeOwnerAuthState,
  saveOwnerSession,
  loadOwnerSession,
  signOutOwnerAccount,
  resetOwnerAuthState,
  type TutorialItem,
  type NotificationItem,
  type GiftOfferItem,
  type RemoteAppSettings,
} from './lib/firebase';
import { usePWAInstall } from './hooks/usePWAInstall';
import { OnboardingScreen } from './components/OnboardingScreen';
import { UnlockChoiceScreen } from './components/UnlockChoiceScreen';
import { MainApp, type SavedPromptItem } from './components/MainApp';
import { OwnerStudio } from './components/OwnerStudio';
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
} from './components/Modals';

type AppStep = 'onboarding' | 'unlock' | 'main' | 'owner_studio';

interface PersistedState {
  step: Exclude<AppStep, 'owner_studio'>;
  name: string;
  handle: string;
  countryCode: string;
  pinSet: boolean;
  pinLength: number;
  language: LanguageCode;
  alertsEnabled: boolean;
  watchAdsResetAt: number | null;
  watchProgress: Record<string, number>;
  savedPrompts: SavedPromptItem[];
}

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
  watchAdsResetAt: null,
  watchProgress: {},
  savedPrompts: [],
};

function loadState(): PersistedState {
  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const validStep: PersistedState['step'] =
      parsed.step === 'onboarding' || parsed.step === 'unlock' || parsed.step === 'main'
        ? parsed.step
        : 'onboarding';
    const validLang: LanguageCode =
      parsed.language === 'en' || parsed.language === 'bn' || parsed.language === 'hi'
        ? parsed.language
        : 'en';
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
      watchAdsResetAt:
        typeof parsed.watchAdsResetAt === 'number' ? parsed.watchAdsResetAt : null,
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
  const [appSettings, setAppSettings] = useState<RemoteAppSettings>(DEFAULT_APP_SETTINGS);
  const [tutorials, setTutorials] = useState<TutorialItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [giftOffers, setGiftOffers] = useState<GiftOfferItem[]>([]);

  // Strict persistent Owner Studio routing (role + activeView in state & localStorage!)
  const [initialOwner] = useState(() => loadOwnerSession());
  const [role, setRole] = useState<'owner' | 'viewer'>(initialOwner.role);
  const [ownerEmail, setOwnerEmail] = useState<string | null>(initialOwner.email);
  const [activeView, setActiveView] = useState<'owner_studio' | 'official_viewer' | 'viewer'>(
    initialOwner.role === 'owner' ? initialOwner.activeView : 'viewer'
  );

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
    const unsubOwnerAuth = subscribeOwnerAuthState((detectedEmail) => {
      setRole('owner');
      setOwnerEmail(detectedEmail);
      setActiveView((prev) => {
        const nextView = prev === 'official_viewer' ? 'official_viewer' : 'owner_studio';
        saveOwnerSession(detectedEmail, nextView);
        return nextView;
      });
    });

    const unsubSettings = subscribeAppSettings((remote) => {
      setAppSettings(remote);
    });
    const unsubTutorials = subscribeTutorials((items) => {
      setTutorials(items);
    });
    const unsubNotifications = subscribeNotifications((items) => {
      setNotifications(items);
    });
    const unsubGiftOffers = subscribeGiftOffers((items) => {
      setGiftOffers(items);
    });
    return () => {
      unsubOwnerAuth();
      unsubSettings();
      unsubTutorials();
      unsubNotifications();
      unsubGiftOffers();
    };
  }, []);

  const t = TRANSLATIONS[state.language];
  const isOwner = role === 'owner';
  const isOfficialViewerMode = isOwner && activeView === 'official_viewer';

  const openComingSoon = (customBody?: string) => {
    setComingSoonCustomBody(customBody);
    setComingSoonOpen(true);
  };

  const handleSavePrompt = (tutorialTitle: string, prompt: string) => {
    setState((s) => {
      if (s.savedPrompts.some((p) => p.prompt === prompt)) return s;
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

  const handleOwnerSignOut = async () => {
    await signOutOwnerAccount();
    setRole('viewer');
    setOwnerEmail(null);
    setActiveView('viewer');
  };

  const handleResetOwnerLoginState = async () => {
    await resetOwnerAuthState();
    setRole('viewer');
    setOwnerEmail(null);
    setActiveView('viewer');
    setNovexsaModalOpen(false);
    setState((s) => ({ ...s, step: 'onboarding' }));
  };

  const handleEnterOfficialViewerMode = () => {
    const email = ownerEmail || OWNER_EMAIL;
    saveOwnerSession(email, 'official_viewer');
    setActiveView('official_viewer');
  };

  const handleReturnToOwnerStudio = () => {
    const email = ownerEmail || OWNER_EMAIL;
    saveOwnerSession(email, 'owner_studio');
    setActiveView('owner_studio');
  };

  // STRICT RULE: Owner account ALWAYS renders standalone full-screen Owner Studio unless explicitly viewing Official Viewer Mode.
  // Normal viewer header, bottom nav bar, and Credits pill are completely hidden.
  if (isOwner && activeView !== 'official_viewer') {
    return (
      <div dir="ltr" className="app-shell">
        <OwnerStudio
          ownerEmail={ownerEmail || OWNER_EMAIL}
          settings={appSettings}
          tutorials={tutorials}
          onUpdateSettings={(partial) =>
            setAppSettings((prev) => ({ ...prev, ...partial }))
          }
          onOpenOfficialViewerMode={handleEnterOfficialViewerMode}
          onResetOwnerLoginState={() => void handleResetOwnerLoginState()}
          onSignOut={() => void handleOwnerSignOut()}
        />
      </div>
    );
  }

  return (
    <div dir="ltr" className="app-shell">
      {!isOfficialViewerMode && state.step === 'onboarding' && (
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

      {!isOfficialViewerMode && state.step === 'unlock' && (
        <UnlockChoiceScreen
          t={t}
          name={state.name}
          handle={state.handle}
          onTriggerComingSoon={() => openComingSoon()}
          onContinue={() => setState((s) => ({ ...s, step: 'main' }))}
          onBack={() => setState((s) => ({ ...s, step: 'onboarding' }))}
        />
      )}

      {(isOfficialViewerMode || state.step === 'main') && (
        <MainApp
          t={t}
          name={isOfficialViewerMode ? 'Owner' : state.name}
          handle={isOfficialViewerMode ? 'NovexaOwner' : state.handle}
          countryCode={state.countryCode}
          pinLength={state.pinLength}
          credits={0}
          referEnabled={appSettings.referAndEarnEnabled}
          referralBonusCredits={appSettings.referralBonusCredits}
          liveAds={appSettings.liveAds}
          livePayments={appSettings.livePayments}
          watchAdsResetHours={appSettings.watchAdsResetHours}
          watchAdsResetAt={state.watchAdsResetAt}
          isOfficialViewerMode={isOfficialViewerMode}
          isAdFree={isOfficialViewerMode}
          isInstalled={isInstalled}
          categories={appSettings.categories}
          tutorials={tutorials}
          watchProgress={state.watchProgress}
          savedPrompts={state.savedPrompts}
          onInstallApp={() => void install()}
          onSavePrompt={handleSavePrompt}
          onDeletePrompt={handleDeletePrompt}
          onAdvanceProgress={handleAdvanceProgress}
          onOpenGift={() => setGiftModalOpen(true)}
          onOpenNotifications={() => setNotificationsOpen(true)}
          onOpenMenu={() => setMenuOpen(true)}
          onOpenEditName={() => setEditNameOpen(true)}
          onOpenRequestTutorial={() => setRequestModalOpen(true)}
          onBackToOwnerStudio={handleReturnToOwnerStudio}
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
        onAuthSuccess={({ email, isOwner: isOwnerAuth }) => {
          const normalized = email.trim().toLowerCase();
          if (isOwnerAuth || normalized === OWNER_EMAIL) {
            saveOwnerSession(OWNER_EMAIL, 'owner_studio');
            setRole('owner');
            setOwnerEmail(OWNER_EMAIL);
            setActiveView('owner_studio');
          } else {
            setState((s) => ({ ...s, step: 'main' }));
          }
        }}
        onClose={() => setNovexsaModalOpen(false)}
      />

      <GiftCodeModal
        open={giftModalOpen}
        t={t}
        offers={giftOffers}
        livePayments={appSettings.livePayments}
        referEnabled={appSettings.referAndEarnEnabled}
        onClose={() => setGiftModalOpen(false)}
        onClaimOffer={() => openComingSoon()}
        onRedeem={(paused) => openComingSoon(paused ? t.referPausedMsg : undefined)}
      />

      <RequestTutorialModal
        open={requestModalOpen}
        t={t}
        categories={appSettings.categories}
        userHandle={isOfficialViewerMode ? 'NovexaOwner' : state.handle}
        onClose={() => setRequestModalOpen(false)}
      />

      <NotificationsDrawer
        open={notificationsOpen}
        t={t}
        items={notifications}
        onClose={() => setNotificationsOpen(false)}
      />

      <MenuDrawer
        open={menuOpen}
        t={t}
        name={isOfficialViewerMode ? 'Owner' : state.name}
        handle={isOfficialViewerMode ? 'NovexaOwner' : state.handle}
        countryCode={state.countryCode}
        language={state.language}
        isInstalled={isInstalled}
        onInstallApp={() => void install()}
        onLanguageChange={(lang) => setState((s) => ({ ...s, language: lang }))}
        onOpenSettings={() => setSettingsOpen(true)}
        onClose={() => setMenuOpen(false)}
      />

      <EditNameModal
        open={editNameOpen}
        t={t}
        currentName={isOfficialViewerMode ? 'Owner' : state.name}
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
    </div>
  );
}
