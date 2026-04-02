import { useEffect, useRef, useState } from 'react';

const GOOGLE_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
let scriptPromise;

const loadGoogleScript = () => {
  if (window.google?.accounts?.id) {
    return Promise.resolve();
  }

  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const existingScript = document.querySelector(`script[src="${GOOGLE_SCRIPT_SRC}"]`);
      if (existingScript) {
        existingScript.addEventListener('load', () => resolve(), { once: true });
        existingScript.addEventListener('error', () => reject(new Error('Google script yuklanmadi')), { once: true });
        return;
      }

      const script = document.createElement('script');
      script.src = GOOGLE_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Google script yuklanmadi'));
      document.head.appendChild(script);
    });
  }

  return scriptPromise;
};

export default function GoogleSignInButton({ clientId, onSuccess, onError, disabled = false }) {
  const buttonRef = useRef(null);
  const successRef = useRef(onSuccess);
  const errorRef = useRef(onError);
  const [scriptError, setScriptError] = useState('');

  useEffect(() => {
    successRef.current = onSuccess;
  }, [onSuccess]);

  useEffect(() => {
    errorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    if (!clientId || !buttonRef.current) return undefined;

    let isCancelled = false;

    loadGoogleScript()
      .then(() => {
        if (isCancelled || !window.google?.accounts?.id || !buttonRef.current) return;

        setScriptError('');
        buttonRef.current.innerHTML = '';

        window.google.accounts.id.initialize({
          client_id: clientId,
          auto_select: false,
          ux_mode: 'popup',
          callback: async (response) => {
            if (!response?.credential) {
              errorRef.current?.('Google credential olinmadi');
              return;
            }

            try {
              await successRef.current?.(response.credential);
            } catch (error) {
              errorRef.current?.(error.message || 'Google orqali kirishda xatolik yuz berdi');
            }
          },
        });

        window.google.accounts.id.renderButton(buttonRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'signin_with',
          shape: 'pill',
          logo_alignment: 'left',
          width: Math.max(buttonRef.current.offsetWidth || 320, 260),
        });
      })
      .catch((error) => {
        if (isCancelled) return;

        setScriptError(error.message || 'Google tugmasini yuklab bo\'lmadi');
      });

    return () => {
      isCancelled = true;
    };
  }, [clientId]);

  if (!clientId) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
        Google kirish uchun `VITE_GOOGLE_CLIENT_ID` kiritilmagan.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div
        className={`min-h-[44px] rounded-xl ${disabled ? 'pointer-events-none opacity-60' : ''}`}
        ref={buttonRef}
      />
      {scriptError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {scriptError}
        </div>
      )}
    </div>
  );
}
