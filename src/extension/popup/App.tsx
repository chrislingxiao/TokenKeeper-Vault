import { useEffect, useRef } from 'react'
import { useTokenStore } from '../../store'
import MainScreen from '../../ui/screens/MainScreen'
import LockScreen from '../../ui/components/LockScreen'
import SetupScreen from '../../ui/components/SetupScreen'
import ToastContainer from '../../ui/components/Toast'

function App() {
  const { init, isLoading, isLocked, isFirstUse } = useTokenStore()
  const initialized = useRef(false)

  useEffect(() => {
    // Only initialize once
    if (initialized.current) {
      console.log('App: init already called, skipping')
      return;
    }
    initialized.current = true;
    console.log('App: calling init()')
    
    let cleanup: (() => void) | undefined;
    
    init().then((cleanupFn) => {
      cleanup = cleanupFn;
    });

    return () => {
      cleanup?.();
    };
  }, [init])

  if (isLoading) {
    return (
      <div className="w-[400px] h-[600px] bg-bg-primary flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/10 border-t-accent-primary rounded-full animate-spin" />
      </div>
    )
  }

  // First time setup
  if (isFirstUse) {
    return (
      <div className="w-[400px] h-[600px] bg-bg-primary text-text-primary overflow-hidden">
        <SetupScreen />
      </div>
    )
  }

  return (
    <div className="w-[400px] h-[600px] bg-bg-primary text-text-primary overflow-hidden">
      {isLocked ? <LockScreen /> : <MainScreen />}
      <ToastContainer />
    </div>
  )
}

export default App
