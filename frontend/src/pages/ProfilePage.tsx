
import { useEffect, useState, type FormEvent } from "react";

import {
  Mail,
  Phone,
  ShieldCheck,
  User,
  LogOut,
  Pencil,
  LockKeyhole,
  Save,
  X,
  CheckCircle,
  Eye,
  EyeOff,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import DashboardLayout from "../components/DashboardLayout";
import StatusBadge from "../components/StatusBadge";

import useAuth from "../hooks/useAuth";

import {
  updateMyProfile,
  changeMyPassword,
} from "../services/profileService";

import "../styles/customer-profile.css";

function getErrorMessage(error: unknown): string {
  const apiError = error as {
    response?: {
      data?: {
        detail?: string;
        message?: string;
      };
    };
    message?: string;
  };

  return (
    apiError.response?.data?.detail ||
    apiError.response?.data?.message ||
    apiError.message ||
    "Something went wrong. Please try again."
  );
}

export default function ProfilePage() {
  const { user, logout, refreshUser } = useAuth();

  const navigate = useNavigate();

  const isCustomer = user?.role === "CUSTOMER";

  const [isEditing, setIsEditing] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  if (!user) {
    return (
      <DashboardLayout>
        <div className="page-state-card">
          <p>Unable to load profile.</p>
        </div>
      </DashboardLayout>
    );
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const resetProfileForm = () => {
    setFullName(user.full_name);
    setEmail(user.email);
    setPhone(user.phone);
    setProfileError("");
    setProfileMessage("");
    setIsEditing(false);
  };

  const handleProfileUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setProfileError("");
    setProfileMessage("");

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

    if (!/^[A-Za-z][A-Za-z .'-]{1,99}$/.test(cleanName)) {
      setProfileError(
        "Enter a valid full name using at least 2 characters.",
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setProfileError("Enter a valid email address.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setProfileError(
        "Enter a valid 10-digit Indian mobile number.",
      );
      return;
    }

    try {
      setIsSavingProfile(true);

      await updateMyProfile({
        full_name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
      });

      await refreshUser();

      setIsEditing(false);
      setProfileMessage("Your profile has been updated successfully.");
    } catch (error) {
      setProfileError(getErrorMessage(error));
    } finally {
      setIsSavingProfile(false);
    }
  };

  const resetPasswordForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError("");
    setPasswordMessage("");
    setIsChangingPassword(false);
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  const handlePasswordUpdate = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setPasswordError("");
    setPasswordMessage("");

    if (!currentPassword) {
      setPasswordError("Enter your current password.");
      return;
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      setPasswordError(
        "New password must contain between 8 and 128 characters.",
      );
      return;
    }

    const strongPassword =
      /[A-Z]/.test(newPassword) &&
      /[a-z]/.test(newPassword) &&
      /\d/.test(newPassword) &&
      /[^A-Za-z0-9]/.test(newPassword);

    if (!strongPassword) {
      setPasswordError(
        "Password must include uppercase, lowercase, a number, and a special character.",
      );
      return;
    }

    if (newPassword === currentPassword) {
      setPasswordError(
        "Your new password must be different from your current password.",
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    try {
      setIsSavingPassword(true);

      const response = await changeMyPassword({
        current_password: currentPassword,
        new_password: newPassword,
      });

      setPasswordMessage(
        response.message || "Password updated successfully.",
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setIsChangingPassword(false);
    } catch (error) {
      setPasswordError(getErrorMessage(error));
    } finally {
      setIsSavingPassword(false);
    }
  };

  const firstLetter = user.full_name.charAt(0).toUpperCase();

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <span className="eyebrow">ACCOUNT</span>
          <h1>My Profile</h1>
          <p>
            View your account information and manage your personal details.
          </p>
        </div>
      </div>

      <div className="profile-page-grid">
        {/* MAIN PROFILE CARD */}

        <section className="profile-card profile-main-card">
          <div className="profile-avatar">{firstLetter}</div>

          <h2>{user.full_name}</h2>

          <p className="profile-email">{user.email}</p>

          <div className="profile-role">
            <StatusBadge status={user.role} />
          </div>

          <div className="profile-divider" />

          <div className="profile-info-list">
            <div className="profile-info-row">
              <span className="profile-info-icon">
                <User size={18} />
              </span>

              <div>
                <small>Full Name</small>
                <strong>{user.full_name}</strong>
              </div>
            </div>

            <div className="profile-info-row">
              <span className="profile-info-icon">
                <Mail size={18} />
              </span>

              <div>
                <small>Email Address</small>
                <strong>{user.email}</strong>
              </div>
            </div>

            <div className="profile-info-row">
              <span className="profile-info-icon">
                <Phone size={18} />
              </span>

              <div>
                <small>Phone Number</small>
                <strong>{user.phone}</strong>
              </div>
            </div>

            <div className="profile-info-row">
              <span className="profile-info-icon">
                <ShieldCheck size={18} />
              </span>

              <div>
                <small>Account Role</small>
                <strong>{user.role}</strong>
              </div>
            </div>
          </div>
        </section>

        {/* ACCOUNT INFORMATION */}

        <section className="profile-card">
          <div className="section-heading">
            <div>
              <span className="eyebrow">ACCOUNT STATUS</span>
              <h2>Account Information</h2>
            </div>
          </div>

          <div className="account-status-box">
            <div
              className={`status-dot ${user.is_active ? "active" : ""}`}
            />

            <div>
              <strong>
                {user.is_active ? "Account Active" : "Account Inactive"}
              </strong>

              <p>
                Your account is currently{" "}
                {user.is_active
                  ? "active and ready to use."
                  : "inactive."}
              </p>
            </div>
          </div>

          <div className="profile-note">
            <strong>Role-based access</strong>

            <p>
              Your dashboard and available features are automatically
              controlled according to your account role.
            </p>
          </div>

          <button
            type="button"
            className="danger-action-button"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Sign Out
          </button>
        </section>
      </div>

      {/* CUSTOMER-ONLY PROFILE MANAGEMENT */}

      {isCustomer && (
        <div className="customer-profile-management">
          {/* EDIT PROFILE */}

          <section className="customer-profile-panel">
            <div className="customer-profile-panel-header">
              <div>
                <span className="eyebrow">PERSONAL DETAILS</span>
                <h2>Edit Profile</h2>
                <p>Keep your contact information up to date.</p>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  className="customer-profile-secondary-button"
                  onClick={() => {
                    setProfileMessage("");
                    setProfileError("");
                    setIsEditing(true);
                  }}
                >
                  <Pencil size={16} />
                  Edit Details
                </button>
              )}
            </div>

            {profileMessage && (
              <div className="customer-profile-alert success">
                <CheckCircle size={17} />
                {profileMessage}
              </div>
            )}

            {profileError && (
              <div className="customer-profile-alert error">
                {profileError}
              </div>
            )}

            {isEditing ? (
              <form onSubmit={handleProfileUpdate}>
                <div className="customer-profile-form-grid">
                  <label className="customer-profile-field">
                    <span>Full Name</span>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      placeholder="Enter your full name"
                      maxLength={100}
                      required
                    />
                  </label>

                  <label className="customer-profile-field">
                    <span>Email Address</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="Enter your email"
                      required
                    />
                  </label>

                  <label className="customer-profile-field">
                    <span>Phone Number</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="10-digit mobile number"
                      maxLength={10}
                      required
                    />
                  </label>
                </div>

                <div className="customer-profile-actions">
                  <button
                    type="button"
                    className="customer-profile-cancel-button"
                    onClick={resetProfileForm}
                    disabled={isSavingProfile}
                  >
                    <X size={16} />
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="customer-profile-primary-button"
                    disabled={isSavingProfile}
                  >
                    <Save size={16} />
                    {isSavingProfile ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            ) : (
              <p className="customer-profile-readonly-note">
                Your saved personal details are displayed above.
              </p>
            )}
          </section>

          {/* CHANGE PASSWORD */}

          <section className="customer-profile-panel">
            <div className="customer-profile-panel-header">
              <div>
                <span className="eyebrow">ACCOUNT SECURITY</span>
                <h2>Change Password</h2>
                <p>Update your password to keep your account secure.</p>
              </div>

              {!isChangingPassword && (
                <button
                  type="button"
                  className="customer-profile-secondary-button"
                  onClick={() => {
                    setPasswordMessage("");
                    setPasswordError("");
                    setIsChangingPassword(true);
                  }}
                >
                  <LockKeyhole size={16} />
                  Change Password
                </button>
              )}
            </div>

            {passwordMessage && (
              <div className="customer-profile-alert success">
                <CheckCircle size={17} />
                {passwordMessage}
              </div>
            )}

            {passwordError && (
              <div className="customer-profile-alert error">
                {passwordError}
              </div>
            )}

            {isChangingPassword ? (
              <form onSubmit={handlePasswordUpdate}>
                <div className="customer-profile-password-fields">
                  <label className="customer-profile-field">
                    <span>Current Password</span>

                    <div className="customer-profile-password-input">
                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        value={currentPassword}
                        onChange={(event) =>
                          setCurrentPassword(event.target.value)
                        }
                        placeholder="Enter current password"
                        autoComplete="current-password"
                        required
                      />

                      <button
                        type="button"
                        aria-label={
                          showCurrentPassword
                            ? "Hide current password"
                            : "Show current password"
                        }
                        onClick={() =>
                          setShowCurrentPassword((previous) => !previous)
                        }
                      >
                        {showCurrentPassword ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                    </div>
                  </label>

                  <label className="customer-profile-field">
                    <span>New Password</span>

                    <div className="customer-profile-password-input">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(event) =>
                          setNewPassword(event.target.value)
                        }
                        placeholder="Enter new password"
                        autoComplete="new-password"
                        maxLength={128}
                        required
                      />

                      <button
                        type="button"
                        aria-label={
                          showNewPassword
                            ? "Hide new password"
                            : "Show new password"
                        }
                        onClick={() =>
                          setShowNewPassword((previous) => !previous)
                        }
                      >
                        {showNewPassword ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                    </div>
                  </label>

                  <label className="customer-profile-field">
                    <span>Confirm New Password</span>

                    <div className="customer-profile-password-input">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(event) =>
                          setConfirmPassword(event.target.value)
                        }
                        placeholder="Confirm new password"
                        autoComplete="new-password"
                        maxLength={128}
                        required
                      />

                      <button
                        type="button"
                        aria-label={
                          showConfirmPassword
                            ? "Hide confirmation password"
                            : "Show confirmation password"
                        }
                        onClick={() =>
                          setShowConfirmPassword((previous) => !previous)
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                    </div>
                  </label>
                </div>

                <p className="customer-profile-password-hint">
                  Use at least 8 characters with uppercase and lowercase
                  letters, a number, and a special character.
                </p>

                <div className="customer-profile-actions">
                  <button
                    type="button"
                    className="customer-profile-cancel-button"
                    onClick={resetPasswordForm}
                    disabled={isSavingPassword}
                  >
                    <X size={16} />
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="customer-profile-primary-button"
                    disabled={isSavingPassword}
                  >
                    <LockKeyhole size={16} />
                    {isSavingPassword ? "Updating..." : "Update Password"}
                  </button>
                </div>
              </form>
            ) : (
              <p className="customer-profile-readonly-note">
                Your password is protected. Use the button above to change it.
              </p>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
