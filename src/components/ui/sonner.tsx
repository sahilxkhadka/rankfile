import { Toaster as Sonner, type ToasterProps } from 'sonner';

/** Short messages. On a phone they sit just above the tab bar. */
function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="bottom-center"
      mobileOffset={{ bottom: 'calc(5rem + env(safe-area-inset-bottom))' }}
      style={{ '--normal-bg': 'var(--text)', '--normal-text': 'var(--sky)', '--normal-border': 'transparent', '--border-radius': '14px', fontFamily: 'inherit' } as React.CSSProperties}
      toastOptions={{ style: { fontSize: '1rem', fontWeight: 600 }, actionButtonStyle: { height: 34, padding: '2px 14px 0', borderRadius: 10, background: 'var(--signal)', color: 'var(--on-signal)', fontSize: '0.95rem', fontWeight: 800 } }}
      {...props}
    />
  );
}

export { Toaster };
