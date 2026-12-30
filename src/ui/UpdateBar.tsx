import { useRegisterSW } from 'virtual:pwa-register/preact';

export function UpdateBar() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    // telefon potrafi trzymać aplikację w pamięci całymi dniami, więc sprawdzamy przy każdym powrocie do niej
    onRegisteredSW(_url, registration) {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && navigator.onLine) registration?.update().catch(() => {});
      });
    },
  });
  if (!needRefresh) return null;
  return (
    <div class="update" role="status">
      <span>Nowa wersja aplikacji</span>
      <button type="button" onClick={() => updateServiceWorker()}>Odśwież</button>
    </div>
  );
}
