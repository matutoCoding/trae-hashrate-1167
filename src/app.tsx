import React, { useEffect, useRef } from 'react';
import { useDidShow, useDidHide } from '@tarojs/taro';
import { useCourseStore } from './store/useCourseStore';
import './app.scss';

let autoCheckTimer: ReturnType<typeof setInterval> | null = null;

const runAutoChecks = () => {
  const released = useCourseStore.getState().checkAndReleaseTimeoutBookings();
  if (released > 0) {
    console.log('[App] Auto-check released', released, 'bookings');
  }
  const expired = useCourseStore.getState().checkWaitlistConfirmExpiration();
  if (expired > 0) {
    console.log('[App] Auto-check expired', expired, 'waitlist confirmations');
  }
};

function App(props) {
  const hasRunRef = useRef(false);

  useEffect(() => {
    if (hasRunRef.current) return;
    hasRunRef.current = true;

    setTimeout(() => runAutoChecks(), 1000);

    autoCheckTimer = setInterval(runAutoChecks, 15000);

    return () => {
      if (autoCheckTimer) {
        clearInterval(autoCheckTimer);
        autoCheckTimer = null;
      }
    };
  }, []);

  useDidShow(() => {
    if (!autoCheckTimer) {
      autoCheckTimer = setInterval(runAutoChecks, 15000);
    }
    setTimeout(() => runAutoChecks(), 300);
  });

  useDidHide(() => {
    if (autoCheckTimer) {
      clearInterval(autoCheckTimer);
      autoCheckTimer = null;
    }
  });

  return props.children;
}

export default App;
