<script setup>
import { ref, computed, onMounted } from "vue";
import { Notyf } from "notyf";
import "notyf/notyf.min.css";
import api from "../api.js";

const notyf = new Notyf();

const profile = ref(null);
const loading = ref(true);
const error = ref(null);

// Password Form State
const newPassword = ref("");
const confirmPassword = ref("");
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);
const isUpdatingPassword = ref(false);

const fullName = computed(() => {
  if (!profile.value) return "User";
  const parts = [profile.value.firstName, profile.value.lastName].filter(Boolean);
  return parts.length ? parts.join(" ") : "User";
});

const initials = computed(() => {
  const first = profile.value?.firstName?.[0] || "";
  const last = profile.value?.lastName?.[0] || "";
  const combined = `${first}${last}`.trim();
  if (combined) return combined.toUpperCase();
  return (profile.value?.email?.[0] || "U").toUpperCase();
});

const isPasswordValid = computed(() => newPassword.value.length >= 8);
const passwordsMatch = computed(() => confirmPassword.value !== "" && newPassword.value === confirmPassword.value);

const canSubmitPassword = computed(() => {
  return !isUpdatingPassword.value && isPasswordValid.value && passwordsMatch.value;
});

async function fetchProfile() {
  loading.value = true;
  error.value = null;
  try {
    const response = await api.get("/users/details");
    profile.value = response.data?.details ?? null;
  } catch (err) {
    error.value = err.response?.data?.error ?? err.response?.data?.message ?? "Failed to load profile details.";
  } finally {
    loading.value = false;
  }
}

async function handleUpdatePassword(e) {
  e.preventDefault();
  if (!canSubmitPassword.value) return;

  isUpdatingPassword.value = true;
  try {
    const response = await api.patch("/users/update-password", {
      newPassword: newPassword.value,
    });

    notyf.success(response.data?.message);
    newPassword.value = "";
    confirmPassword.value = "";
    showNewPassword.value = false;
    showConfirmPassword.value = false;
  } catch (err) {
    const message = err.response?.data?.error ?? err.response?.data?.message ?? "Failed to update password.";
    notyf.error(message);
  } finally {
    isUpdatingPassword.value = false;
  }
}

onMounted(() => {
  fetchProfile();
});
</script>

<template>
  <div class="profile-page">
    <div class="profile-wrapper">
      <!-- Page Header -->
      <header class="profile-top">
        <div>
          <div class="profile-eyebrow">
            <i class="bi bi-terminal"></i>
            <span>Developer Account</span>
          </div>
          <h1 class="profile-heading">Profile &amp; Security</h1>
          <p class="profile-lead">Manage your author identity, contact details, and password.</p>
        </div>
      </header>

      <!-- Loading -->
      <div v-if="loading" class="profile-status">
        <div class="profile-spinner" role="status" aria-label="Loading profile"></div>
        <p class="profile-status__text">Loading your account details...</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="profile-status profile-status--error" role="alert">
        <div class="profile-status__icon" aria-hidden="true">!</div>
        <h2 class="profile-status__title">Unable to load profile</h2>
        <p class="profile-status__text">{{ error }}</p>
        <button type="button" class="profile-btn profile-btn--secondary mt-3" @click="fetchProfile">Try Again</button>
      </div>

      <!-- Main Content -->
      <div v-else-if="profile" class="profile-stack">
        <!-- Identity Card -->
        <section class="profile-banner">
          <div class="profile-banner__accent" aria-hidden="true"></div>
          <div class="profile-banner__body">
            <div class="profile-avatar" aria-hidden="true">
              {{ initials }}
            </div>

            <div class="profile-banner__identity">
              <div class="profile-banner__name-row">
                <h2 class="profile-banner__name">{{ fullName }}</h2>
                <span class="profile-role-badge">
                  <i class="bi bi-code-slash"></i>
                  <span>{{ profile.isAdmin ? "Admin Maintainer" : "Dev Contributor" }}</span>
                </span>
              </div>
              <p class="profile-banner__email">{{ profile.email }}</p>
            </div>

            <div class="profile-banner__pills" aria-hidden="true">
              <span class="profile-meta-chip">
                <i class="bi bi-check-circle-fill"></i>
                <span>Active Account</span>
              </span>
            </div>
          </div>
        </section>

        <!-- Personal Details Section -->
        <section class="profile-section">
          <div class="profile-section__aside">
            <span class="profile-section__kicker">Identity</span>
            <h3 class="profile-section__title">Account Details</h3>
            <p class="profile-section__desc">Displayed on your published articles and technical discussion notes.</p>
          </div>

          <div class="profile-section__card">
            <div class="profile-info-grid">
              <div class="profile-info-cell">
                <span class="profile-info-cell__label">First Name</span>
                <span class="profile-info-cell__value">{{ profile.firstName || "—" }}</span>
              </div>

              <div class="profile-info-cell">
                <span class="profile-info-cell__label">Last Name</span>
                <span class="profile-info-cell__value">{{ profile.lastName || "—" }}</span>
              </div>

              <div class="profile-info-cell">
                <span class="profile-info-cell__label">Email Address</span>
                <span class="profile-info-cell__value text-break">{{ profile.email || "—" }}</span>
              </div>

              <div class="profile-info-cell">
                <span class="profile-info-cell__label">Mobile Number</span>
                <span class="profile-info-cell__value">{{ profile.mobileNo || "—" }}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Security / Password Section -->
        <section class="profile-section">
          <div class="profile-section__aside">
            <span class="profile-section__kicker">Credentials</span>
            <h3 class="profile-section__title">Password &amp; Security</h3>
            <p class="profile-section__desc">Choose at least 8 characters to keep your account protected.</p>
          </div>

          <div class="profile-section__card">
            <form @submit="handleUpdatePassword">
              <div class="profile-form-grid">
                <div class="profile-field-group">
                  <label for="newPasswordInput" class="profile-label">New Password</label>
                  <div class="profile-input-wrap">
                    <input
                      id="newPasswordInput"
                      :type="showNewPassword ? 'text' : 'password'"
                      class="profile-input"
                      placeholder="Minimum 8 characters"
                      :disabled="isUpdatingPassword"
                      v-model="newPassword"
                    />
                    <button
                      type="button"
                      class="profile-eye-btn"
                      :aria-label="showNewPassword ? 'Hide password' : 'Show password'"
                      @click="showNewPassword = !showNewPassword"
                    >
                      <i :class="showNewPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                    </button>
                  </div>
                  <p v-if="newPassword && !isPasswordValid" class="profile-error-text">
                    Password must be at least 8 characters long.
                  </p>
                  <p v-else-if="newPassword && isPasswordValid" class="profile-hint-text">
                    Length requirement met (8+ characters).
                  </p>
                </div>

                <div class="profile-field-group">
                  <label for="confirmNewPasswordInput" class="profile-label">Confirm Password</label>
                  <div class="profile-input-wrap">
                    <input
                      id="confirmNewPasswordInput"
                      :type="showConfirmPassword ? 'text' : 'password'"
                      class="profile-input"
                      placeholder="Re-enter new password"
                      :disabled="isUpdatingPassword"
                      v-model="confirmPassword"
                    />
                    <button
                      type="button"
                      class="profile-eye-btn"
                      :aria-label="showConfirmPassword ? 'Hide password' : 'Show password'"
                      @click="showConfirmPassword = !showConfirmPassword"
                    >
                      <i :class="showConfirmPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                    </button>
                  </div>
                  <p v-if="confirmPassword && !passwordsMatch" class="profile-error-text">Passwords do not match.</p>
                  <p v-else-if="passwordsMatch" class="profile-hint-text">Passwords match.</p>
                </div>
              </div>

              <div class="profile-form-actions">
                <span class="profile-form-status">
                  {{ canSubmitPassword ? "Ready to update password" : "Enter & confirm a valid password" }}
                </span>
                <button
                  type="submit"
                  class="profile-btn"
                  :class="canSubmitPassword ? 'profile-btn--primary' : 'profile-btn--disabled'"
                  :disabled="!canSubmitPassword"
                >
                  {{ isUpdatingPassword ? "Updating..." : "Update Password" }}
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
