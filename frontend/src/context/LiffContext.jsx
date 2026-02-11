import React, { createContext, useContext, useState, useEffect } from "react";
import liff from "@line/liff";

const LiffContext = createContext(null);

const LIFF_ID = import.meta.env.VITE_LIFF_ID;

export const LiffProvider = ({ children }) => {
  const [lineProfile, setLineProfile] = useState(null);
  const [isLiffReady, setIsLiffReady] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [liffError, setLiffError] = useState(null);

  useEffect(() => {
    const initLiff = async () => {
      try {
        await liff.init({ liffId: LIFF_ID });
        setIsLiffReady(true);

        if (liff.isLoggedIn()) {
          const profile = await liff.getProfile();
          setLineProfile(profile);
          setIsLoggedIn(true);
        } else {
          // In local dev without LIFF ID, we might mock this or force login
          console.log("Not logged in (or running locally)");
          // Mock profile for dev
          setLineProfile({ userId: "mock_user_123", displayName: "Test User" });
          setIsLoggedIn(true); // Treat mock as logged in for dev
        }
      } catch (err) {
        console.error("LIFF Init Error", err);
        setLiffError(err);
        // Mock profile for dev if LIFF fails
        // Mock profile for dev if LIFF fails
        setLineProfile({ userId: "mock_user_123", displayName: "Test User" });
        setIsLoggedIn(true); // Treat mock as logged in for dev
        setIsLiffReady(true);
      }
    };

    initLiff();
  }, []);

  const sendMessageToChat = async (text) => {
    if (!liff.isInClient()) {
      throw new Error("This feature is only available within the LINE App.");
    }
    await liff.sendMessages([{ type: "text", text }]);
  };

  const closeWindow = () => {
    if (liff.isInClient()) {
      liff.closeWindow();
    }
  };

  const value = {
    liff,
    lineProfile,
    isLiffReady,
    isLoggedIn,
    liffError,
    isInClient: liff.isInClient?.() || false,
    sendMessageToChat,
    closeWindow,
  };

  return <LiffContext.Provider value={value}>{children}</LiffContext.Provider>;
};

export const useLiff = () => {
  const context = useContext(LiffContext);
  if (!context) {
    throw new Error("useLiff must be used within a LiffProvider");
  }
  return context;
};

export default LiffContext;
