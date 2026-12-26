
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    UserRound,
    Mail,
    CalendarDays,
    ShieldCheck,
    LockKeyhole,
    Eye,
    EyeOff,
    Save,
    LogOut,
    Target,
    Code2,
    Calculator,
    CheckCircle2,
    RefreshCw,
    AlertCircle
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";

import {
    getProfile,
    updateProfile,
    changePassword
} from "../services/profileService";

import {
    getDashboard
} from "../services/dashboardService";

import "../styles/profile.css";

const EMPTY_PASSWORDS = {
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
};

function getError(error) {
    const data = error?.response?.data;

    if (Array.isArray(data?.errors) && data.errors.length) {
        return data.errors
            .map((item) => item.message)
            .join(" • ");
    }

    return (
        data?.message ||
        error?.userMessage ||
        error?.message ||
        "Something went wrong. Please try again."
    );
}

function formatDate(value) {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata"
    });
}

// Reusable password input
function PasswordField({
    label,
    value,
    onChange,
    autoComplete,
    disabled,
    minLength
}) {
    const [visible, setVisible] = useState(false);

    return (
        <label className="pf-field">
            <span>{label}</span>

            <div className="pf-password-input">

                <input
                    type={visible ? "text" : "password"}
                    value={value}
                    onChange={(e) =>
                        onChange(e.target.value)
                    }
                    autoComplete={autoComplete}
                    placeholder={`Enter ${label.toLowerCase()}`}
                    disabled={disabled}
                    minLength={minLength}
                    required
                />

                <button
                    type="button"
                    className="pf-eye"
                    onClick={() =>
                        setVisible((previous) => !previous)
                    }
                    aria-label={
                        visible
                            ? "Hide password"
                            : "Show password"
                    }
                >
                    {visible
                        ? <EyeOff size={19} />
                        : <Eye size={19} />
                    }
                </button>

            </div>
        </label>
    );
}

function Message({ message, error = false }) {
    if (!message) return null;

    return (
        <div
            className={
                error ? "pf-error" : "pf-success"
            }
            role={error ? "alert" : "status"}
        >
            {error
                ? <AlertCircle size={19} />
                : <CheckCircle2 size={19} />
            }

            <span>{message}</span>
        </div>
    );
}

function StatCard({ label, value, icon: Icon }) {
    return (
        <article className="pf-stat">

            <div className="pf-stat-icon">
                <Icon size={21} />
            </div>

            <p>{label}</p>

            <h3>{value}</h3>

        </article>
    );
}

export default function Profile() {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [dashboard, setDashboard] = useState(null);

    const [form, setForm] = useState({
        name: "",
        email: "",
        currentPassword: ""
    });

    const [passwords, setPasswords] =
        useState(EMPTY_PASSWORDS);

    const [loading, setLoading] = useState(true);
    const [summaryLoading, setSummaryLoading] =
        useState(true);

    const [saving, setSaving] = useState(false);
    const [changing, setChanging] = useState(false);

    const [loadError, setLoadError] = useState("");
    const [summaryError, setSummaryError] = useState("");

    const [profileError, setProfileError] = useState("");
    const [profileSuccess, setProfileSuccess] =
        useState("");

    const [passwordError, setPasswordError] =
        useState("");

    const [passwordSuccess, setPasswordSuccess] =
        useState("");

    const [refreshKey, setRefreshKey] = useState(0);

    // Load profile
    useEffect(() => {
        let active = true;

        async function loadProfile() {
            setLoading(true);
            setLoadError("");

            try {
                const data = await getProfile();

                if (!data.user) {
                    throw new Error(
                        "Invalid profile response"
                    );
                }

                if (!active) return;

                setProfile(data.user);

                setForm({
                    name: data.user.name || "",
                    email: data.user.email || "",
                    currentPassword: ""
                });

            } catch (error) {
                if (active) {
                    setLoadError(getError(error));
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadProfile();

        return () => {
            active = false;
        };

    }, [refreshKey]);

    // Load placement summary
    useEffect(() => {
        let active = true;

        async function loadSummary() {
            setSummaryLoading(true);
            setSummaryError("");

            try {
                const data = await getDashboard();

                if (active) {
                    setDashboard(data);
                }

            } catch (error) {
                if (active) {
                    setSummaryError(getError(error));
                }
            } finally {
                if (active) {
                    setSummaryLoading(false);
                }
            }
        }

        loadSummary();

        return () => {
            active = false;
        };

    }, [refreshKey]);

    // Update profile
    async function handleProfileSave(event) {
        event.preventDefault();

        if (saving || changing) return;

        setProfileError("");
        setProfileSuccess("");

        const name = form.name.trim();
        const email = form.email.trim().toLowerCase();

        if (name.length < 2 || name.length > 100) {
            setProfileError(
                "Name must contain 2 to 100 characters."
            );

            return;
        }

        if (!form.currentPassword) {
            setProfileError(
                "Enter your current password."
            );

            return;
        }

        setSaving(true);

        try {
            const data = await updateProfile({
                name,
                email,
                currentPassword: form.currentPassword
            });

            setProfile(data.user);

            setForm({
                name: data.user.name,
                email: data.user.email,
                currentPassword: ""
            });

            setProfileSuccess(
                "Profile updated successfully. Refresh the page to update your navbar."
            );

        } catch (error) {
            setProfileError(getError(error));
        } finally {
            setSaving(false);
        }
    }

    // Reset profile form
    function resetProfile() {
        setForm({
            name: profile.name,
            email: profile.email,
            currentPassword: ""
        });

        setProfileError("");
        setProfileSuccess("");
    }

    // Change password
    async function handlePasswordChange(event) {
        event.preventDefault();

        if (saving || changing) return;

        setPasswordError("");
        setPasswordSuccess("");

        if (passwords.newPassword.length < 8) {
            setPasswordError(
                "New password must contain at least 8 characters."
            );

            return;
        }

        if (
            new TextEncoder()
                .encode(passwords.newPassword).length > 72
        ) {
            setPasswordError(
                "Password must not exceed 72 bytes."
            );

            return;
        }

        if (
            passwords.currentPassword ===
            passwords.newPassword
        ) {
            setPasswordError(
                "Choose a different new password."
            );

            return;
        }

        if (
            passwords.newPassword !==
            passwords.confirmPassword
        ) {
            setPasswordError(
                "Passwords do not match."
            );

            return;
        }

        setChanging(true);

        try {
            await changePassword(passwords);

            setPasswords(EMPTY_PASSWORDS);

            setForm((previous) => ({
                ...previous,
                currentPassword: ""
            }));

            setPasswordSuccess(
                "Password changed successfully. Log out and sign in with your new password."
            );

        } catch (error) {
            setPasswordError(getError(error));
        } finally {
            setChanging(false);
        }
    }

    function handleLogout() {
        logout();

        navigate("/login", {
            replace: true
        });
    }

    if (loading) {
        return (
            <div className="pf-card pf-loading">
                <div className="pf-spinner" />
                Loading your profile...
            </div>
        );
    }

    if (loadError || !profile) {
        return (
            <div className="pf-card">

                <Message
                    message={
                        loadError || "Profile unavailable"
                    }
                    error
                />

                <button
                    className="pf-btn pf-primary"
                    onClick={() =>
                        setRefreshKey((value) => value + 1)
                    }
                >
                    <RefreshCw size={17} />
                    Try Again
                </button>

            </div>
        );
    }

    const initials = profile.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0]?.toUpperCase())
        .join("");

    const overview = dashboard?.overview;
    const readiness = dashboard?.readiness;

    const changed =
        form.name.trim() !== profile.name ||
        form.email.trim().toLowerCase() !== profile.email;

    return (
        <main className="pf-page">

            {/* Header */}
            <header className="pf-page-header">

                <div>
                    <div className="pf-eyebrow">
                        <UserRound size={17} />
                        ACCOUNT MANAGEMENT
                    </div>

                    <h1>My Profile</h1>

                    <p>
                        Manage your personal information,
                        account security and placement journey.
                    </p>
                </div>

                <button
                    className="pf-btn pf-secondary"
                    disabled={saving || changing}
                    onClick={() =>
                        setRefreshKey((value) => value + 1)
                    }
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>

            </header>

            {/* Profile Overview */}
            <section className="pf-card pf-identity">

                <div className="pf-avatar">
                    {initials || "U"}
                </div>

                <div className="pf-identity-content">

                    <h2>{profile.name}</h2>

                    <p>PlacementOS Student</p>

                    <div className="pf-meta">
                        <Mail size={16} />
                        {profile.email}
                    </div>

                    <div className="pf-meta">
                        <CalendarDays size={16} />
                        Member since {formatDate(profile.createdAt)}
                    </div>

                </div>

                <div className="pf-account-badge">
                    <ShieldCheck size={18} />
                    Registered Account
                </div>

            </section>

            {/* Profile and Security Forms */}
            <div className="pf-form-grid">

                {/* Personal Information */}
                <section className="pf-card">

                    <div className="pf-section-heading">

                        <div className="pf-section-icon">
                            <UserRound size={22} />
                        </div>

                        <div>
                            <h2>Personal Information</h2>
                            <p>Update your account details.</p>
                        </div>

                    </div>

                    <Message
                        message={profileError}
                        error
                    />

                    <Message message={profileSuccess} />

                    <form
                        className="pf-form"
                        onSubmit={handleProfileSave}
                    >

                        <label className="pf-field">
                            <span>Full Name</span>

                            <input
                                type="text"
                                value={form.name}
                                minLength={2}
                                maxLength={100}
                                autoComplete="name"
                                disabled={saving || changing}
                                required
                                onChange={(e) =>
                                    setForm((previous) => ({
                                        ...previous,
                                        name: e.target.value
                                    }))
                                }
                            />
                        </label>

                        <label className="pf-field">
                            <span>Email Address</span>

                            <input
                                type="email"
                                value={form.email}
                                autoComplete="email"
                                disabled={saving || changing}
                                required
                                onChange={(e) =>
                                    setForm((previous) => ({
                                        ...previous,
                                        email: e.target.value
                                    }))
                                }
                            />
                        </label>

                        <PasswordField
                            label="Current Password"
                            value={form.currentPassword}
                            autoComplete="current-password"
                            disabled={saving || changing}
                            onChange={(value) =>
                                setForm((previous) => ({
                                    ...previous,
                                    currentPassword: value
                                }))
                            }
                        />

                        <p className="pf-hint">
                            Confirm your current password
                            before updating account details.
                        </p>

                        <div className="pf-actions">

                            <button
                                type="button"
                                className="pf-btn pf-secondary"
                                disabled={saving || changing}
                                onClick={resetProfile}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="pf-btn pf-primary"
                                disabled={
                                    saving ||
                                    changing ||
                                    !changed
                                }
                            >
                                <Save size={17} />

                                {saving
                                    ? "Saving..."
                                    : "Save Changes"
                                }
                            </button>

                        </div>

                    </form>

                    {profileSuccess && (
                        <button
                            className="pf-btn pf-secondary"
                            disabled={saving || changing}
                            onClick={() =>
                                window.location.reload()
                            }
                        >
                            <RefreshCw size={16} />
                            Refresh Account Information
                        </button>
                    )}

                </section>

                {/* Account Security */}
                <section className="pf-card">

                    <div className="pf-section-heading">

                        <div className="pf-section-icon">
                            <LockKeyhole size={22} />
                        </div>

                        <div>
                            <h2>Account Security</h2>
                            <p>Manage your account password.</p>
                        </div>

                    </div>

                    <Message
                        message={passwordError}
                        error
                    />

                    <Message message={passwordSuccess} />

                    <form
                        className="pf-form"
                        onSubmit={handlePasswordChange}
                    >

                        <PasswordField
                            label="Current Password"
                            value={passwords.currentPassword}
                            autoComplete="current-password"
                            disabled={changing || saving}
                            onChange={(value) =>
                                setPasswords((previous) => ({
                                    ...previous,
                                    currentPassword: value
                                }))
                            }
                        />

                        <PasswordField
                            label="New Password"
                            value={passwords.newPassword}
                            autoComplete="new-password"
                            minLength={8}
                            disabled={changing || saving}
                            onChange={(value) =>
                                setPasswords((previous) => ({
                                    ...previous,
                                    newPassword: value
                                }))
                            }
                        />

                        <PasswordField
                            label="Confirm New Password"
                            value={passwords.confirmPassword}
                            autoComplete="new-password"
                            minLength={8}
                            disabled={changing || saving}
                            onChange={(value) =>
                                setPasswords((previous) => ({
                                    ...previous,
                                    confirmPassword: value
                                }))
                            }
                        />

                        <div className="pf-security-note">
                            <ShieldCheck size={19} />

                            <div>
                                <strong>Password requirements</strong>

                                <p>
                                    At least 8 characters.
                                    Use a unique, strong password
                                    that you do not use elsewhere.
                                </p>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="pf-btn pf-primary"
                            disabled={changing || saving}
                        >
                            <LockKeyhole size={17} />

                            {changing
                                ? "Changing Password..."
                                : "Change Password"
                            }
                        </button>

                    </form>

                </section>

            </div>

            {/* Placement Summary */}
            <section className="pf-summary">

                <div className="pf-summary-heading">
                    <h2>My Placement Journey</h2>

                    <p>
                        A quick overview of your preparation.
                    </p>
                </div>

                {summaryLoading ? (

                    <div className="pf-card pf-loading">
                        <div className="pf-spinner" />
                        Loading preparation summary...
                    </div>

                ) : summaryError ? (

                    <Message
                        message={summaryError}
                        error
                    />

                ) : (

                    <div className="pf-stat-grid">

                        <StatCard
                            label="Placement Readiness"
                            value={
                                readiness?.score != null
                                    ? `${readiness.score}%`
                                    : "—"
                            }
                            icon={Target}
                        />

                        <StatCard
                            label="DSA Problems Solved"
                            value={overview?.dsaSolved ?? "—"}
                            icon={Code2}
                        />

                        <StatCard
                            label="Aptitude Accuracy"
                            value={
                                overview?.aptitudeAccuracy != null
                                    ? `${overview.aptitudeAccuracy}%`
                                    : "—"
                            }
                            icon={Calculator}
                        />

                        <StatCard
                            label="Tasks Completed"
                            value={overview?.tasksCompleted ?? "—"}
                            icon={CheckCircle2}
                        />

                    </div>

                )}

            </section>

            {/* Logout */}
            <section className="pf-card pf-session">

                <div>
                    <h2>Account Session</h2>

                    <p>
                        Sign out of your current PlacementOS session.
                    </p>
                </div>

                <button
                    className="pf-btn pf-danger"
                    onClick={handleLogout}
                    disabled={saving || changing}
                >
                    <LogOut size={18} />
                    Logout
                </button>

            </section>

        </main>
    );
}
