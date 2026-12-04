import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import Toast from "../components/Toast/Toast";
import PreNav from "../components/Navbar/PreNav";
import Admin from "../components/Settings/Admin";
import { useAuth } from "../context/AuthContext";
import axios, { updateCacheOnPreferenceChange } from "../api/axiosInstance";
import { Preferences } from "../platform/preferences.js";
import {
  DEFAULT_SERVER_URL,
  getStoredServerUrl,
  persistServerUrl,
  resetServerUrlToDefault,
} from "../config/serverUrl.js";
import { verifyAndNormalizeServerUrl } from "../utils/verifyServerUrl.js";
import { BRAND } from "../config/brand.js";

const Settings = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const path = location.pathname.split("/").pop();

  const tabs = [
    { id: "profile", label: "Profile" },
    { id: "display", label: "Display" },
    { id: "server", label: "Server" },
    ...(user?.role === "admin" ? [{ id: "admin", label: "Admin" }] : []),
  ];

  const validTab = tabs.find((tab) => tab.id === path);
  const [activeTab, setActiveTab] = useState(validTab?.id || tabs[0].id);

  useEffect(() => {
    if (path === "admin" && user?.role !== "admin") {
      navigate(`/settings/${tabs[0].id}`, { replace: true });
      return;
    }

    if (!validTab) {
      navigate(`/settings/${tabs[0].id}`, { replace: true });
    } else {
      setActiveTab(validTab.id);
    }
  }, [location.pathname, navigate, validTab, path, user]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    navigate(`/settings/${tabId}`, { replace: true });
  };

  return (
    <>
      <PreNav name="SETTINGS" />
      <div className="settings-container">
        <div className="settings-sidebar">
          {tabs.map((tab) => (
            <motion.div
              key={tab.id}
              className={`sidebar-tab ${
                activeTab === tab.id ? "active-indicator" : ""
              }`}
              onClick={() => handleTabChange(tab.id)}
            >
              {tab.label}
            </motion.div>
          ))}
        </div>
        <div className="settings-sidebar-info">
          <div style={{ height: "100%" }} key={activeTab}>
            {activeTab === "profile" && <ProfileSettings user={user} />}
            {activeTab === "display" && <DisplaySettings />}
            {activeTab === "server" && <ServerSettings />}
            {activeTab === "admin" && user?.role === "admin" && <Admin />}
          </div>
        </div>
      </div>
    </>
  );
};
const ServerSettings = () => {
  const [currentUrl, setCurrentUrl] = useState("");
  const [draftUrl, setDraftUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");

  useEffect(() => {
    const load = async () => {
      const url = (await getStoredServerUrl()) || DEFAULT_SERVER_URL || "";
      setCurrentUrl(url);
      setDraftUrl(url);
    };
    load();
  }, []);

  const applyUrl = async (validUrl) => {
    await persistServerUrl(validUrl);
    updateCacheOnPreferenceChange("IP", validUrl);
    localStorage.removeItem("first_startup_check");
    await Preferences.remove({ key: "first_startup_check" });
    setCurrentUrl(validUrl);
    setDraftUrl(validUrl);
    setToastMessage("Server connection updated.");
    setToastType("success");
    setShowToast(true);
    setTimeout(() => {
      window.location.href = "/";
    }, 1200);
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    try {
      const validUrl = await verifyAndNormalizeServerUrl(draftUrl);
      if (validUrl) {
        await applyUrl(validUrl);
      } else {
        setToastMessage(
          "Unable to connect. Check the address and try again.",
        );
        setToastType("error");
        setShowToast(true);
      }
    } catch (error) {
      console.error("Error setting server URL:", error);
      setToastMessage("Failed to update server URL.");
      setToastType("error");
      setShowToast(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetDefault = async () => {
    if (!DEFAULT_SERVER_URL) return;
    setIsSubmitting(true);
    try {
      const validUrl = await verifyAndNormalizeServerUrl(DEFAULT_SERVER_URL);
      if (validUrl) {
        await resetServerUrlToDefault();
        await applyUrl(validUrl);
      } else {
        setToastMessage("Default server is not reachable right now.");
        setToastType("error");
        setShowToast(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {showToast && (
        <Toast
          message={toastMessage}
          type={toastType}
          duration={3000}
          onClose={() => setShowToast(false)}
        />
      )}
      <div className="settings-content">
        <div className="settings-title">Server</div>
        <p className="ip-label" style={{ marginBottom: "1rem" }}>
          {BRAND.shortName} connects to your media backend. The app ships with
          a default URL; you can point it elsewhere anytime.
        </p>
        <div className="input-container">
          <div className="ip-label">
            Active server (domain or URL, e.g. example.com or https://host:31415)
          </div>
          <div className="username-input">
            <input
              type="text"
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              disabled={isSubmitting}
            />
          </div>
        </div>
        {currentUrl && (
          <div className="folder-div" style={{ marginTop: "0.75rem" }}>
            <div className="folder-name-div">Currently: {currentUrl}</div>
          </div>
        )}
        <div
          className="login-button-container"
          style={{ marginTop: "1.25rem" }}
          onClick={isSubmitting ? undefined : handleSave}
        >
          <div className="glass-button">
            <AnimatePresence mode="wait">
              {isSubmitting ? (
                <motion.span key="busy">Saving…</motion.span>
              ) : (
                <motion.span key="save">Save server URL</motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
        {DEFAULT_SERVER_URL ? (
          <div
            className="change-password-button"
            style={{ marginTop: "1rem", cursor: "pointer" }}
            onClick={isSubmitting ? undefined : handleResetDefault}
          >
            Reset to default ({DEFAULT_SERVER_URL})
          </div>
        ) : null}
      </div>
    </>
  );
};

const ProfileSettings = ({ user }) => {
  const [newPass, setNewPass] = useState("");
  const [confirmNewPass, setConfirmNewPass] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("Completed successfully");
  const [toastType, setToastType] = useState("success");

  const handlePassChange = async () => {
    setShowToast(false);

    if (newPass.length > 0 && confirmNewPass.length > 0) {
      if (newPass !== confirmNewPass) {
        setToastType("error");
        setToastMessage("Passwords don't match");
        setShowToast(true);
        return;
      }

      if (newPass.length < 8) {
        setToastType("error");
        setToastMessage("Password must be at least 8 characters long");
        setShowToast(true);
        return;
      }

      try {
        const response = await axios.post(
          "/api/auth/password-change",
          {
            newPassword: newPass,
          },
          { withCredentials: true }
        );

        setToastType("success");
        setToastMessage("Password changed successfully");
        setShowToast(true);
        setNewPass("");
        setConfirmNewPass("");
      } catch (error) {
        const errorMessage =
          error.response?.data?.message || "Failed to change password";
        setToastType("error");
        setToastMessage(errorMessage);
        setShowToast(true);
        console.error("Password change error:", error);
      }
    } else {
      setToastType("error");
      setToastMessage("Please fill in both password fields");
      setShowToast(true);
    }
  };
  return (
    <>
      {showToast && (
        <Toast
          message={toastMessage}
          type={toastType}
          duration={3000}
          onClose={() => setShowToast(false)}
        />
      )}
      <div className="settings-content">
        <div className="settings-title">Profile Settings</div>
        <div className="img-container">{user?.username}</div>
        <div className="password-form">
          <label>New Password</label>
          <input
            type="password"
            className="password"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
          />
          <label>Confirm New Password</label>
          <input
            type="password"
            className="password"
            value={confirmNewPass}
            onChange={(e) => setConfirmNewPass(e.target.value)}
          />
          <div onClick={handlePassChange} className="change-password-button">
            Change Password
          </div>
        </div>
      </div>
    </>
  );
};

const DisplaySettings = () => (
  <div className="settings-content">
    <div className="settings-title">Display Settings</div>
    <div className="theme-label">Theme</div>
    <select name="languages" id="lang">
      <option value="glassmorphism">Glassmorphism</option>
    </select>
  </div>
);
export default Settings;
