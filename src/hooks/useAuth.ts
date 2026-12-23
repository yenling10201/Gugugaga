import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  getStandaloneBrowserUrl,
  isEmbeddedWebview,
  isPopupFallbackError,
  signInWithGoogle,
  signOutUser,
} from '../firebase/client';

export interface AuthUserSummary {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

export interface AuthController {
  user: AuthUserSummary | null;
  authLoading: boolean;
  signingIn: boolean;
  authError: string | null;
  needsExternalBrowser: boolean;
  standaloneUrl: string;
  signIn: () => Promise<AuthUserSummary | null>;
  signOut: () => Promise<void>;
  clearAuthError: () => void;
}

function mapFirebaseUser(user: User | null): AuthUserSummary | null {
  if (!user) {
    return null;
  }
  return {
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    photoURL: user.photoURL,
  };
}

export function useAuth(): AuthController {
  const [user, setUser] = useState<AuthUserSummary | null>(() =>
    mapFirebaseUser(auth.currentUser),
  );
  const [authLoading, setAuthLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [needsExternalBrowser, setNeedsExternalBrowser] = useState(() =>
    isEmbeddedWebview(),
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(mapFirebaseUser(firebaseUser));
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  const signIn = useCallback(async (): Promise<AuthUserSummary | null> => {
    setAuthError(null);
    setSigningIn(true);
    try {
      const signedInUser = await signInWithGoogle();
      const summary = mapFirebaseUser(signedInUser);
      if (summary) {
        setUser(summary);
        setNeedsExternalBrowser(false);
      }
      return summary;
    } catch (error) {
      if (isPopupFallbackError(error)) {
        setNeedsExternalBrowser(true);
        setAuthError(
          '瀏覽器阻擋了登入視窗或目前處於內嵌預覽環境，請點擊下方按鈕在新分頁開啟並登入。',
        );
      } else {
        setAuthError('Google 登入失敗，請稍後再試一次。');
      }
      return null;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    try {
      await signOutUser();
      setUser(null);
    } catch {
      setAuthError('登出時發生錯誤，請稍後再試。');
    }
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  return {
    user,
    authLoading,
    signingIn,
    authError,
    needsExternalBrowser,
    standaloneUrl: getStandaloneBrowserUrl(),
    signIn,
    signOut,
    clearAuthError,
  };
}
