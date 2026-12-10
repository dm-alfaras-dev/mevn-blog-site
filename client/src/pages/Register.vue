<script setup>
import { watch, ref, onBeforeMount } from "vue";
import { Notyf } from "notyf";
import { useRouter } from "vue-router";
import { useGlobalStore } from "../stores/global.js";
import api from "../api.js";

const firstName = ref("");
const lastName = ref("");
const mobileNo = ref("");
const email = ref("");
const password = ref("");
const confirmPass = ref("");
const showPassword = ref(false);
const showConfirmPass = ref(false);
const isEnabled = ref(false);
const isLoading = ref(false);

const notyf = new Notyf();
const router = useRouter();
const { user } = useGlobalStore();

watch([firstName, lastName, mobileNo, email, password, confirmPass], (currentValue) => {
  if (
    (currentValue[0] ?? "").trim() !== "" &&
    (currentValue[1] ?? "").trim() !== "" &&
    (currentValue[2] ?? "").trim().length === 11 &&
    (currentValue[3] ?? "").trim() !== "" &&
    (currentValue[4] ?? "").length >= 8 &&
    (currentValue[5] ?? "") !== "" &&
    (currentValue[4] ?? "") === (currentValue[5] ?? "")
  ) {
    isEnabled.value = true;
  } else {
    isEnabled.value = false;
  }
});

async function handleSubmit(e) {
  e.preventDefault();
  if (isLoading.value) return;

  isLoading.value = true;
  try {
    const response = await api.post("/users/register", {
      firstName: firstName.value,
      lastName: lastName.value,
      mobileNo: mobileNo.value,
      email: email.value,
      password: password.value,
    });

    if (response.status === 201) {
      notyf.success(response.data.message);

      firstName.value = "";
      lastName.value = "";
      mobileNo.value = "";
      email.value = "";
      password.value = "";
      confirmPass.value = "";
      showPassword.value = false;
      showConfirmPass.value = false;

      router.push({ path: "/login" });
    } else {
      notyf.error("Registration Failed. Please contact administrator.");
    }
  } catch (e) {
    if (
      e.response &&
      (e.response.status === 404 || e.response.status === 401 || e.response.status === 400 || e.response.status === 409)
    ) {
      notyf.error(e.response.data.message);
    } else {
      notyf.error("Registration Failed. Please contact administrator.");
    }
  } finally {
    isLoading.value = false;
  }
}

onBeforeMount(() => {
  if (user.token) {
    router.push({ path: "/blogs" });
  }
});
</script>

<template>
  <div class="auth-shell container-fluid min-vh-100 d-flex align-items-start justify-content-center pt-5 px-3 pb-5">
    <div class="auth-panel rounded-4 p-4 p-md-5 w-100 mt-2 shadow-sm">
      <div class="mb-4 text-center">
        <div class="auth-brand-badge d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3">
          <i class="bi bi-journal-richtext"></i>
          <span class="fw-semibold small">Blogy</span>
        </div>
        <h1 class="auth-heading h2 fw-bold mb-1">Create Account</h1>
        <p class="auth-subtext small mb-0">Join Blogy to publish web dev guides, build logs, and join code threads</p>
      </div>

      <form @submit="handleSubmit">
        <div class="row g-3 mb-3">
          <div class="col-sm-6">
            <label for="firstNameInput" class="form-label auth-label">First Name</label>
            <input
              type="text"
              class="form-control auth-field"
              id="firstNameInput"
              placeholder="First name"
              :disabled="isLoading"
              v-model="firstName"
            />
          </div>

          <div class="col-sm-6">
            <label for="lastNameInput" class="form-label auth-label">Last Name</label>
            <input
              type="text"
              class="form-control auth-field"
              id="lastNameInput"
              placeholder="Last name"
              :disabled="isLoading"
              v-model="lastName"
            />
          </div>
        </div>

        <div class="mb-3">
          <label for="emailInput" class="form-label auth-label">Email Address</label>
          <input
            type="email"
            class="form-control auth-field"
            id="emailInput"
            placeholder="you@domain.com"
            :disabled="isLoading"
            v-model="email"
          />
        </div>

        <div class="mb-3">
          <label for="mobileInput" class="form-label auth-label">Mobile Number</label>
          <input
            type="tel"
            class="form-control auth-field"
            id="mobileInput"
            placeholder="09123456789"
            maxlength="11"
            :disabled="isLoading"
            v-model="mobileNo"
          />
        </div>

        <div class="mb-3">
          <label for="passwordInput" class="form-label auth-label">Password</label>
          <div class="auth-password-wrap">
            <input
              :type="showPassword ? 'text' : 'password'"
              class="form-control auth-field auth-password-field"
              id="passwordInput"
              placeholder="Create a password"
              :disabled="isLoading"
              v-model="password"
            />
            <button
              type="button"
              class="auth-eye-btn"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              :disabled="isLoading"
              @click="showPassword = !showPassword"
            >
              <i :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
            </button>
          </div>
        </div>

        <div class="mb-4">
          <label for="cpasswordInput" class="form-label auth-label">Confirm Password</label>
          <div class="auth-password-wrap">
            <input
              :type="showConfirmPass ? 'text' : 'password'"
              class="form-control auth-field auth-password-field"
              id="cpasswordInput"
              placeholder="Repeat your password"
              :disabled="isLoading"
              v-model="confirmPass"
            />
            <button
              type="button"
              class="auth-eye-btn"
              :aria-label="showConfirmPass ? 'Hide password' : 'Show password'"
              :disabled="isLoading"
              @click="showConfirmPass = !showConfirmPass"
            >
              <i :class="showConfirmPass ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
            </button>
          </div>
          <div v-if="confirmPass && password !== confirmPass" class="auth-mismatch small mt-1">
            Passwords do not match.
          </div>
        </div>

        <div class="d-grid pt-2">
          <button
            type="submit"
            class="btn auth-btn-active py-2 rounded-pill fw-semibold"
            v-if="isEnabled && !isLoading"
          >
            Create Account
          </button>
          <button type="submit" class="btn auth-btn-disabled py-2 rounded-pill fw-semibold" disabled v-else>
            {{ isLoading ? "Creating Account..." : "Create Account" }}
          </button>
        </div>
      </form>

      <p class="auth-switch text-center small mt-4 mb-0">
        Already have an account?
        <router-link :to="{ name: 'Login' }" class="auth-link fw-semibold">Login</router-link>
      </p>
    </div>
  </div>
</template>
