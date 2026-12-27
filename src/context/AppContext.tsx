import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  NotificationItem,
  PortfolioProject,
  PriceItem,
  RequestStatus,
  ServiceItem,
  ServiceRequestItem,
  UserProfile,
} from "@shared/types";
import { authProvider } from "../config/auth";
import { getAuthAccessToken, getStoredToken, setStoredToken } from "../api/client";
import { getSupabaseClient } from "../lib/supabase";
import { authService } from "../features/auth/services/authService";
import { authErrorMessage } from "../features/auth/services/authErrors";
import { catalogService } from "../features/catalog/services/catalogService";
import { notificationsService } from "../features/notifications/services/notificationsService";
import { requestsService } from "../features/requests/services/requestsService";

export interface ToastMessage {
  id: number;
  type: "success" | "error" | "info";
  text: string;
}

interface AppContextValue {
  user: UserProfile | null;
  authReady: boolean;
  catalogLoading: boolean;
  workspaceLoading: boolean;
  services: ServiceItem[];
  projects: PortfolioProject[];
  prices: PriceItem[];
  requests: ServiceRequestItem[];
  notifications: NotificationItem[];
  toasts: ToastMessage[];
  passwordRecoveryReady: boolean;
  showToast: (text: string, type?: ToastMessage["type"]) => void;
  dismissToast: (id: number) => void;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
  }) => Promise<boolean>;
  verifySignupOtp: (email: string, token: string) => Promise<UserProfile>;
  resendSignupOtp: (email: string) => Promise<void>;
  requestPasswordRecovery: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (name: string, phone?: string | null) => Promise<void>;
  refreshWorkspace: () => Promise<void>;
  refreshCatalog: (includeInternal?: boolean) => Promise<void>;
  submitRequest: (formData: FormData) => Promise<ServiceRequestItem>;
  replyRequest: (
    id: number,
    payload: {
      body: string;
      quotedAmount?: number | null;
      quoteNotes?: string | null;
      status?: RequestStatus;
    },
  ) => Promise<ServiceRequestItem>;
  updateRequestStatus: (
    id: number,
    status: RequestStatus,
    note?: string,
  ) => Promise<ServiceRequestItem>;
  markNotificationRead: (id?: number) => Promise<void>;
  updatePriceItem: (
    id: number,
    payload: {
      valueEur: number | null;
      qualifier?: PriceItem["qualifier"];
      showPublic?: boolean;
      unit?: string;
    },
  ) => Promise<void>;
  createPriceItem: (payload: {
    name: string;
    area: PriceItem["area"];
    publicGroup: string;
    valueEur: number | null;
    qualifier: PriceItem["qualifier"];
    unit: string;
    showPublic: boolean;
  }) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [passwordRecoveryReady, setPasswordRecoveryReady] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [prices, setPrices] = useState<PriceItem[]>([]);
  const [requests, setRequests] = useState<ServiceRequestItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const profileSyncPromise = useRef<Promise<UserProfile> | null>(null);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((text: string, type: ToastMessage["type"] = "info") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const refreshCatalog = useCallback(async (includeInternal = false) => {
    setCatalogLoading(true);
    try {
      const [svcRes, projRes, priceRes] = await Promise.all([
        catalogService.getServices(),
        catalogService.getProjects(),
        catalogService.getPrices(includeInternal),
      ]);
      setServices(svcRes.services);
      setProjects(projRes.projects);
      setPrices(priceRes.prices);
    } catch (err) {
      console.error("Failed to load catalog:", err);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const refreshWorkspace = useCallback(async () => {
    if (!(await getAuthAccessToken())) {
      setRequests([]);
      setNotifications([]);
      return;
    }
    setWorkspaceLoading(true);
    try {
      const [reqRes, notifRes] = await Promise.all([
        requestsService.list(),
        notificationsService.list(),
      ]);
      setRequests(reqRes.requests);
      setNotifications(notifRes.notifications);
    } catch (err) {
      console.error("Failed to refresh workspace:", err);
    } finally {
      setWorkspaceLoading(false);
    }
  }, []);

  const loadSupabaseProfile = useCallback(async () => {
    if (profileSyncPromise.current) return profileSyncPromise.current;

    const request = (async () => {
      const { user: profile } = await authService.syncProfile();
      setUser(profile);
      await refreshWorkspace();
      return profile;
    })();
    profileSyncPromise.current = request;
    void request.then(
      () => {
        if (profileSyncPromise.current === request) profileSyncPromise.current = null;
      },
      () => {
        if (profileSyncPromise.current === request) profileSyncPromise.current = null;
      },
    );
    return request;
  }, [refreshWorkspace]);

  useEffect(() => {
    refreshCatalog(user?.role === "admin");
  }, [refreshCatalog, user?.role]);

  useEffect(() => {
    if (authProvider === "legacy") {
      async function restoreLegacySession() {
        const token = getStoredToken();
        if (!token) {
          setAuthReady(true);
          return;
        }
        try {
          const { user: restoredUser } = await authService.me();
          setUser(restoredUser);
          await refreshWorkspace();
        } catch {
          setStoredToken(null);
          setUser(null);
        } finally {
          setAuthReady(true);
        }
      }
      void restoreLegacySession();
      return;
    }

    let active = true;
    let supabase: ReturnType<typeof getSupabaseClient>;
    try {
      supabase = getSupabaseClient();
    } catch (error) {
      console.error("Supabase Auth configuration error:", error);
      showToast(
        error instanceof Error ? error.message : "A configuração do Supabase está incompleta.",
        "error",
      );
      setAuthReady(true);
      return;
    }
    setStoredToken(null);
    if (sessionStorage.getItem("st_password_recovery_ready") === "true") {
      setPasswordRecoveryReady(true);
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        setUser(null);
        setRequests([]);
        setNotifications([]);
        setPasswordRecoveryReady(false);
        sessionStorage.removeItem("st_password_recovery_ready");
        return;
      }
      if (event === "PASSWORD_RECOVERY") {
        setPasswordRecoveryReady(true);
        sessionStorage.setItem("st_password_recovery_ready", "true");
        window.location.hash = "/redefinir-palavra-passe";
        return;
      }
      if (event === "SIGNED_IN" && session) {
        window.setTimeout(() => {
          if (!active) return;
          void loadSupabaseProfile().catch((error: unknown) => {
            console.error("Failed to synchronize Supabase profile:", error);
            showToast("Não foi possível carregar o perfil da conta.", "error");
          });
        }, 0);
      }
    });

    async function restoreSupabaseSession() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (data.session) await loadSupabaseProfile();
      } catch (error) {
        console.error("Failed to restore Supabase session:", error);
        showToast("Não foi possível validar a sessão. Tente iniciar sessão novamente.", "error");
      } finally {
        if (active) setAuthReady(true);
      }
    }

    void restoreSupabaseSession();
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadSupabaseProfile, refreshWorkspace, showToast]);

  async function login(email: string, password: string): Promise<UserProfile> {
    if (authProvider === "supabase") {
      const { data, error } = await getSupabaseClient().auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (error) throw new Error(authErrorMessage(error));
      if (!data.session) throw new Error("Não foi possível iniciar a sessão.");
      const profile = await loadSupabaseProfile();
      showToast(`Bem-vindo, ${profile.name}.`, "success");
      return profile;
    }

    const res = await authService.login(email, password);
    setStoredToken(res.token);
    setUser(res.user);
    await refreshWorkspace();
    showToast(`Bem-vindo, ${res.user.name}.`, "success");
    return res.user;
  }

  async function register(payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
  }): Promise<boolean> {
    if (authProvider === "supabase") {
      const { data, error } = await getSupabaseClient().auth.signUp({
        email: payload.email.trim().toLowerCase(),
        password: payload.password,
        options: {
          data: {
            full_name: payload.name.trim(),
            phone: payload.phone?.trim() || null,
          },
        },
      });
      if (error) throw new Error(authErrorMessage(error));
      return Boolean(data.user && data.user.identities?.length !== 0);
    }

    await authService.register(payload);
    showToast("Conta criada. Confirme o seu email para iniciar sessão.", "success");
    return false;
  }

  async function verifySignupOtp(email: string, token: string): Promise<UserProfile> {
    const { data, error } = await getSupabaseClient().auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token,
      type: "email",
    });
    if (error) throw new Error(authErrorMessage(error));
    if (!data.session || !data.user?.email_confirmed_at) {
      throw new Error("Não foi possível confirmar o código. Solicite um novo código.");
    }

    const profile = await loadSupabaseProfile();
    showToast(`Bem-vindo, ${profile.name}.`, "success");
    return profile;
  }

  async function resendSignupOtp(email: string): Promise<void> {
    const { error } = await getSupabaseClient().auth.resend({
      type: "signup",
      email: email.trim().toLowerCase(),
    });
    if (error) throw new Error(authErrorMessage(error));
  }

  async function requestPasswordRecovery(email: string): Promise<void> {
    if (authProvider !== "supabase") {
      throw new Error("A recuperação segura ficará disponível ao ativar Supabase Auth.");
    }
    const { error } = await getSupabaseClient().auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      { redirectTo: window.location.origin },
    );
    if (error) throw new Error(authErrorMessage(error));
  }

  async function updatePassword(password: string): Promise<void> {
    if (authProvider !== "supabase" || !passwordRecoveryReady) {
      throw new Error(
        "Abra o link de recuperação enviado ao seu email para definir uma palavra-passe.",
      );
    }
    const { error } = await getSupabaseClient().auth.updateUser({ password });
    if (error) throw new Error(authErrorMessage(error));
    setPasswordRecoveryReady(false);
    sessionStorage.removeItem("st_password_recovery_ready");
  }

  async function logout(): Promise<void> {
    if (authProvider === "supabase") {
      const { error } = await getSupabaseClient().auth.signOut();
      if (error) {
        showToast(authErrorMessage(error), "error");
        return;
      }
    } else {
      setStoredToken(null);
    }
    setUser(null);
    setRequests([]);
    setNotifications([]);
    showToast("Sessão terminada.", "info");
  }

  async function updateProfile(name: string, phone?: string | null) {
    const res = await authService.updateProfile({ name, phone });
    setUser(res.user);
    showToast("Dados do perfil atualizados.", "success");
  }

  async function submitRequest(formData: FormData): Promise<ServiceRequestItem> {
    const res = await requestsService.create(formData);
    if (user) {
      await refreshWorkspace();
    }
    return res.request;
  }

  async function replyRequest(
    id: number,
    payload: {
      body: string;
      quotedAmount?: number | null;
      quoteNotes?: string | null;
      status?: RequestStatus;
    },
  ): Promise<ServiceRequestItem> {
    const res = await requestsService.reply(id, payload);
    setRequests((prev) => prev.map((r) => (r.id === id ? res.request : r)));
    await refreshWorkspace();
    return res.request;
  }

  async function updateRequestStatus(
    id: number,
    status: RequestStatus,
    note?: string,
  ): Promise<ServiceRequestItem> {
    const res = await requestsService.updateStatus(id, status, note);
    setRequests((prev) => prev.map((r) => (r.id === id ? res.request : r)));
    await refreshWorkspace();
    return res.request;
  }

  async function markNotificationRead(id?: number) {
    await notificationsService.markRead(id);
    setNotifications((prev) =>
      prev.map((n) => (id === undefined || n.id === id ? { ...n, isRead: true } : n)),
    );
  }

  async function updatePriceItem(
    id: number,
    payload: {
      valueEur: number | null;
      qualifier?: PriceItem["qualifier"];
      showPublic?: boolean;
      unit?: string;
    },
  ) {
    const res = await catalogService.updatePrice(id, payload);
    setPrices((prev) => prev.map((p) => (p.id === id ? res.price : p)));
    showToast("Tabela de preços atualizada na base de dados.", "success");
  }

  async function createPriceItem(payload: {
    name: string;
    area: PriceItem["area"];
    publicGroup: string;
    valueEur: number | null;
    qualifier: PriceItem["qualifier"];
    unit: string;
    showPublic: boolean;
  }) {
    const res = await catalogService.createPrice(payload);
    setPrices((prev) => [...prev, res.price]);
    showToast("Novo serviço adicionado à tabela de preços.", "success");
  }

  return (
    <AppContext.Provider
      value={{
        user,
        authReady,
        passwordRecoveryReady,
        catalogLoading,
        workspaceLoading,
        services,
        projects,
        prices,
        requests,
        notifications,
        toasts,
        showToast,
        dismissToast,
        login,
        register,
        verifySignupOtp,
        resendSignupOtp,
        requestPasswordRecovery,
        updatePassword,
        logout,
        updateProfile,
        refreshWorkspace,
        refreshCatalog,
        submitRequest,
        replyRequest,
        updateRequestStatus,
        markNotificationRead,
        updatePriceItem,
        createPriceItem,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
