import React, { useEffect, useRef } from 'react';
import { useDidShow, useDidHide } from '@tarojs/taro';
import { useCourseStore } from './store/useCourseStore';
import './app.scss';

let autoCheckTimer: ReturnType<typeof setInterval> | null = null;

function App(props) {
  const hasRunRef = useRef(false);

  useEffect(() => {
    if (hasRunRef.current) return;
    hasRunRef.current = true;

    setTimeout(() => {
      const released = useCourseStore.getState().checkAndReleaseTimeoutBookings();
      if (released > 0) {
        console.log('[App] Initial check released', released, 'bookings');
      }
    }, 1000);

    autoCheckTimer = setInterval(() => {
      const released = useCourseStore.getState().checkAndReleaseTimeoutBookings();
      if (released > 0) {
        console.log('[App] Periodic check released', released, 'bookings');
      }
    }, 15000);

    return () => {
      if (autoCheckTimer) {
        clearInterval(autoCheckTimer);
        autoCheckTimer = null;
      }
    };
  }, []);

  useDidShow(() => {
    if (!autoCheckTimer) {
      autoCheckTimer = setInterval(() => {
        const released = useCourseStore.getState().checkAndReleaseTimeoutBookings();
        if (released > 0) {
          console.log('[App] Periodic check released', released, 'bookings');
        }
      }, 15000);
    }
    setTimeout(() => {
      useCourseStore.getState().checkAndReleaseTimeoutBookings();
    }, 300);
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
