<template>
  <div class="auth-stage flex flex-center q-pa-md">
    <div class="auth-container full-width" style="max-width: 820px">
      <!-- Unified Split Card with Overlapping Liquid Wave Curtain -->
      <div class="liquid-card relative-position overflow-hidden bg-white">
        <!-- Cairan versi mobile (< 768px): menggenang di atas, membengkak & surut saat berganti mode -->
        <LiquidWaveMobile :mode="mode" class="mobile-only" />

        <!-- Desktop Full-Card Animated Liquid Curtain -->
        <LiquidWavePanel :mode="mode" />

        <!-- Form Column (reveals on opposite side as liquid drains across) -->
        <div
          class="form-column relative-position q-pa-lg q-pa-md-xl"
          :class="mode === 'register' ? 'is-right' : 'is-left'"
        >
          <transition name="form-reveal" mode="out-in">
            <div v-if="mode === 'login'" key="login">
              <div class="form-title text-weight-bolder text-dark">Login</div>
              <div class="text-body2 text-grey-6 q-mt-xs q-mb-lg">
                Login menggunakan username Anda.
              </div>

              <q-form class="q-gutter-y-md" @submit.prevent="handleLogin">
                <div>
                  <label class="field-label">USERNAME</label>
                  <input
                    v-model="loginForm.username"
                    type="text"
                    class="clean-input"
                    placeholder="username"
                    autocomplete="username"
                    required
                  />
                </div>

                <div>
                  <label class="field-label">PASSWORD</label>
                  <input
                    v-model="loginForm.password"
                    type="password"
                    class="clean-input"
                    placeholder="••••••••••"
                    autocomplete="current-password"
                    required
                  />
                </div>

                <CaptchaField
                  ref="loginCaptchaRef"
                  v-model="loginForm.captcha_answer"
                  @update:captcha-key="(k) => (loginForm.captcha_key = k)"
                />

                <button type="submit" class="submit-btn full-width" :disabled="authStore.loading">
                  {{ authStore.loading ? 'Memproses...' : 'Login' }}
                </button>

                <div class="text-center q-pt-xs">
                  <div class="text-caption text-grey-6">Belum punya akun?</div>
                  <button type="button" class="link-btn" @click="mode = 'register'">
                    Daftar sekarang
                  </button>
                </div>
              </q-form>
            </div>

            <div v-else key="register">
              <div class="form-title text-weight-bolder text-dark">Daftarkan Usaha</div>
              <div class="text-body2 text-grey-6 q-mt-xs q-mb-sm">
                Buat akun pemilik tempat usaha olahraga Anda.
              </div>

              <q-form class="q-gutter-y-xs" @submit.prevent="handleRegister">
                <div class="row q-col-gutter-xs">
                  <div class="col-12 col-sm-7">
                    <label class="field-label">NAMA USAHA</label>
                    <input
                      v-model="regForm.business_name"
                      type="text"
                      class="clean-input clean-input-sm"
                      placeholder="Arena Olahraga Anda"
                      required
                    />
                  </div>
                  <div class="col-12 col-sm-5">
                    <label class="field-label">NO. TELEPON</label>
                    <input
                      v-model="regForm.business_phone"
                      type="text"
                      class="clean-input clean-input-sm"
                      placeholder="0812..."
                      required
                    />
                  </div>
                </div>

                <div>
                  <label class="field-label">ALAMAT USAHA</label>
                  <input
                    v-model="regForm.business_address"
                    type="text"
                    class="clean-input clean-input-sm"
                    placeholder="Jl. Contoh No. 10, Kota"
                    required
                  />
                </div>

                <div class="row q-col-gutter-xs">
                  <div class="col-12 col-sm-6">
                    <label class="field-label">NAMA PEMILIK</label>
                    <input
                      v-model="regForm.name"
                      type="text"
                      class="clean-input clean-input-sm"
                      placeholder="Nama lengkap"
                      required
                    />
                  </div>
                  <div class="col-12 col-sm-6">
                    <label class="field-label">USERNAME</label>
                    <input
                      v-model="regForm.username"
                      type="text"
                      class="clean-input clean-input-sm"
                      placeholder="username_unik"
                      autocomplete="off"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label class="field-label">EMAIL</label>
                  <input
                    v-model="regForm.email"
                    type="email"
                    class="clean-input clean-input-sm"
                    placeholder="pemilik@usaha.com"
                    required
                  />
                </div>

                <div class="row q-col-gutter-xs">
                  <div class="col-12 col-sm-6">
                    <label class="field-label">PASSWORD</label>
                    <input
                      v-model="regForm.password"
                      type="password"
                      class="clean-input clean-input-sm"
                      placeholder="Min. 6 karakter"
                      autocomplete="new-password"
                      required
                    />
                  </div>
                  <div class="col-12 col-sm-6">
                    <label class="field-label">KONFIRMASI PASSWORD</label>
                    <input
                      v-model="regForm.password_confirmation"
                      type="password"
                      class="clean-input clean-input-sm"
                      placeholder="Ulangi password"
                      autocomplete="new-password"
                      required
                    />
                  </div>
                </div>

                <CaptchaField
                  ref="regCaptchaRef"
                  v-model="regForm.captcha_answer"
                  compact
                  @update:captcha-key="(k) => (regForm.captcha_key = k)"
                />

                <button
                  type="submit"
                  class="submit-btn full-width q-mt-sm"
                  :disabled="authStore.loading"
                >
                  {{ authStore.loading ? 'Memproses...' : 'Daftar Usaha' }}
                </button>

                <div class="text-center q-pt-xs">
                  <div class="text-caption text-grey-6">Sudah punya akun?</div>
                  <button type="button" class="link-btn" @click="mode = 'login'">Login</button>
                </div>
              </q-form>
            </div>
          </transition>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { notify } from 'src/utils/notify'
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'src/stores/auth'
import { useBusinessStore } from 'src/stores/business'
import LiquidWavePanel from './comp/LiquidWavePanel.vue'
import LiquidWaveMobile from './comp/LiquidWaveMobile.vue'
import CaptchaField from 'src/components/shared/CaptchaField.vue'

const router = useRouter()
const authStore = useAuthStore()
const businessStore = useBusinessStore()

const mode = ref('login')
const loginCaptchaRef = ref(null)
const regCaptchaRef = ref(null)
const loginForm = reactive({ username: '', password: '', captcha_key: '', captcha_answer: '' })
const regForm = reactive({
  business_name: '',
  business_address: '',
  business_phone: '',
  name: '',
  username: '',
  email: '',
  password: '',
  password_confirmation: '',
  captcha_key: '',
  captcha_answer: '',
})

async function handleLogin() {
  try {
    await authStore.login(loginForm)
    notify.success('Login berhasil. Selamat datang, ' + (authStore.user?.name || 'sahabat') + '!')
    if (authStore.hasStaffAccess) {
      businessStore.initFromAuth()
      router.push('/admin/dashboard')
    } else {
      router.push('/app')
    }
  } catch (err) {
    loginCaptchaRef.value?.refresh()
    notify.error(err, 'Login gagal. Periksa username, password, dan kode CAPTCHA.')
  }
}

async function handleRegister() {
  try {
    await authStore.register(regForm)
    notify.success('Pendaftaran usaha berhasil! Selamat datang, ' + (authStore.user?.name || 'Owner') + '!')
    businessStore.initFromAuth()
    router.push('/admin/dashboard')
  } catch (err) {
    regCaptchaRef.value?.refresh()
    notify.error(err, 'Registrasi usaha gagal.')
  }
}
</script>

<style scoped lang="scss">
.auth-stage {
  min-height: 100vh;
  background:
    radial-gradient(circle at 8% 10%, rgba(184, 242, 0, 0.25), transparent 36%),
    radial-gradient(circle at 92% 88%, rgba(184, 242, 0, 0.28), transparent 40%), #f7f9f5;
}

.brand-icon {
  width: 26px;
  height: 26px;
  border-radius: 7px;
  background: #181a17;
}

.handle-pill {
  padding: 5px 14px;
  border-radius: 999px;
  border: 1px solid rgba(24, 26, 23, 0.08);
  font-weight: 500;
}

.liquid-card {
  border-radius: 26px;
  border: 1px solid rgba(24, 26, 23, 0.07);
  box-shadow: 0 28px 64px rgba(24, 26, 23, 0.08);
  min-height: 550px;
}

.form-column {
  width: 47%;
  min-height: 550px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  z-index: 4;
  transition: transform 0s linear 0.16s;

  &.is-left {
    transform: translateX(0);
  }

  &.is-right {
    transform: translateX(112%);
  }
}

.form-title {
  font-size: 1.65rem;
  letter-spacing: -0.03em;
  line-height: 1.15;
}

.field-label {
  display: block;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.07em;
  color: #6b7280;
  margin-bottom: 5px;
}

.clean-input {
  width: 100%;
  height: 44px;
  padding: 0 14px;
  border-radius: 11px;
  border: 1.5px solid transparent;
  background: #f0f2ef;
  color: #181a17;
  font-size: 0.92rem;
  font-family: inherit;
  outline: none;
  transition:
    background 0.15s ease,
    border-color 0.15s ease,
    box-shadow 0.15s ease;

  &::placeholder {
    color: #9ca3af;
  }

  &:focus {
    background: #ffffff;
    border-color: #181a17;
    box-shadow: 0 0 0 3px rgba(184, 242, 0, 0.35);
  }
}

.clean-input-sm {
  height: 38px;
  padding: 0 11px;
  font-size: 0.85rem;
}

.submit-btn {
  height: 46px;
  border: none;
  border-radius: 12px;
  background: #181a17;
  color: #ffffff;
  font-size: 0.92rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  transition:
    transform 0.1s ease-out,
    background 0.15s ease;

  &:hover:not(:disabled) {
    background: #272a25;
  }

  &:active:not(:disabled) {
    transform: scale(0.97);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.link-btn {
  border: none;
  background: transparent;
  color: #181a17;
  font-weight: 700;
  font-size: 0.85rem;
  font-family: inherit;
  cursor: pointer;
  padding: 2px 6px;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.mobile-only {
  display: none;
}

.form-reveal-enter-active {
  transition:
    opacity 0.26s ease 0.22s,
    transform 0.32s cubic-bezier(0.22, 1, 0.36, 1) 0.22s;
}
.form-reveal-leave-active {
  transition:
    opacity 0.14s ease,
    transform 0.16s ease;
}
.form-reveal-enter-from {
  opacity: 0;
  transform: scale(0.97);
}
.form-reveal-leave-to {
  opacity: 0;
  transform: scale(0.97);
}

@media (max-width: 767px) {
  .mobile-only {
    display: block;
  }

  .liquid-card {
    min-height: 690px;
    display: flex;
    flex-direction: column;
  }

  .form-column {
    width: 100%;
    min-height: 690px;
    z-index: 7;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    transition: padding 0s linear 0.16s;

    &.is-left {
      transform: translateX(0);
      padding-top: 175px !important;
      padding-bottom: 24px !important;
    }

    &.is-right {
      transform: translateX(0);
      padding-top: 118px !important;
      padding-bottom: 52px !important;
    }
  }
}
</style>
