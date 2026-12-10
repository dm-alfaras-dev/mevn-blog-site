<script setup>
import { useGlobalStore } from "../stores/global";
import { watch, ref, onBeforeMount } from "vue";
import { Notyf } from "notyf";
import api from "../api";
import { useRouter } from "vue-router";

const router = useRouter();
const globalStore = useGlobalStore();
const { getUserDetails, user } = globalStore;

const email = ref("");
const password = ref("");
const showPassword = ref(false);
const isEnabled = ref(false);
const isLoading = ref(false);

const notyf = new Notyf();

watch([email, password], (currentValue) => {
  if (currentValue.every((input) => input.trim() !== "")) {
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
    let res = await api.post("/users/login", {
      email: email.value,
      password: password.value,
    });

    if (res.data) {
      notyf.success("Login Successful");
      localStorage.setItem("token", res.data.access);
      await getUserDetails(res.data.access);

      email.value = "";
      password.value = "";
      showPassword.value = false;

      const isAdmin = Boolean(globalStore.user?.isAdmin);
      router.push({ path: isAdmin ? "/blogs" : "/" });
    }
  } catch (e) {
    if (e.response && (e.response.status === 404 || e.response.status === 401 || e.response.status === 400)) {
      notyf.error(e.response.data.error);
    } else {
      notyf.error("Login Failed. Please contact administrator.");
    }
  } finally {
    isLoading.value = false;
  }
}

onBeforeMount(() => {
  if (user.token) {
    router.push({ path: user.isAdmin ? "/blogs" : "/" });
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
        <h1 class="auth-heading h2 fw-bold mb-1">Welcome Back</h1>
        <p class="auth-subtext small mb-0">Sign in to read, write, and join the conversation</p>
      </div>

      <form @submit="handleSubmit">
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
        <div class="mb-4">
          <label for="passwordInput" class="form-label auth-label">Password</label>
          <div class="auth-password-wrap">
            <input
              :type="showPassword ? 'text' : 'password'"
              class="form-control auth-field auth-password-field"
              id="passwordInput"
              placeholder="Enter your password"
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
        <div class="d-grid pt-2">
          <button
            type="submit"
            class="btn auth-btn-active py-2 rounded-pill fw-semibold"
            v-if="isEnabled && !isLoading"
          >
            Login
          </button>
          <button type="submit" class="btn auth-btn-disabled py-2 rounded-pill fw-semibold" disabled v-else>
            {{ isLoading ? "Logging in..." : "Login" }}
          </button>
        </div>
      </form>

      <p class="auth-switch text-center small mt-4 mb-0">
        Don't have an account?
        <router-link :to="{ name: 'Register' }" class="auth-link fw-semibold">Register</router-link>
      </p>
    </div>
  </div>
</template>
