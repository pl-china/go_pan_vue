<template>
    <main class="auth-page">
        <section class="auth-shell">
            <div class="brand-panel">
                <div class="brand-content">
                    <div class="brand-logo" aria-label="go-pan logo">
                        <q-icon name="cloud" size="52px" />
                    </div>
                    <h1>go-pan</h1>
                    <p>{{ t("pages.auth.slogan") }}</p>
                </div>
            </div>

            <div class="auth-panel">
                <div class="language-control">
                    <LanguageSwitch />
                </div>

                <div class="auth-card">
                    <h2>{{ mode === "login" ? t("pages.auth.loginTitle") : t("pages.auth.registerTitle") }}</h2>
                    <p class="auth-subtitle">
                        {{ mode === "login" ? t("pages.auth.loginSubtitle") : t("pages.auth.registerSubtitle") }}
                    </p>

                    <q-form class="auth-form" @submit="submit">
                        <q-input v-if="mode === 'register'" v-model="nickname" outlined autocomplete="nickname"
                            :label="t('pages.auth.nickname')"
                            :rules="[value => !!value || t('pages.auth.nicknameRequired')]">
                            <template #prepend>
                                <q-icon name="badge" />
                            </template>
                        </q-input>

                        <q-input v-model="account" outlined autocomplete="username" :label="t('pages.auth.account')"
                            :rules="[value => !!value || t('pages.auth.accountRequired')]">
                            <template #prepend>
                                <q-icon name="person_outline" />
                            </template>
                        </q-input>

                        <q-input v-model="password" outlined autocomplete="current-password"
                            :type="showPassword ? 'text' : 'password'" :label="t('pages.auth.password')"
                            :rules="[value => !!value || t('pages.auth.passwordRequired')]">
                            <template #prepend>
                                <q-icon name="lock_outline" />
                            </template>
                            <template #append>
                                <q-icon :name="showPassword ? 'visibility_off' : 'visibility'" class="cursor-pointer"
                                    @click="showPassword = !showPassword" />
                            </template>
                        </q-input>

                        <q-input v-if="mode === 'register'" v-model="confirmPassword" outlined
                            autocomplete="new-password" :type="showPassword ? 'text' : 'password'"
                            :label="t('pages.auth.confirmPassword')" :rules="[
                                value => !!value || t('pages.auth.confirmPasswordRequired'),
                                value => value === password || t('pages.auth.passwordMismatch')
                            ]">
                            <template #prepend>
                                <q-icon name="lock_reset" />
                            </template>
                        </q-input>

                        <q-btn class="submit-button" unelevated rounded color="primary" type="submit"
                            :label="mode === 'login' ? t('pages.auth.login') : t('pages.auth.register')" />
                    </q-form>
                    <p v-if="authError" class="auth-error" role="status" aria-live="polite">
                        {{ authError }}
                    </p>
                    <p v-if="authSuccess" class="auth-success" role="status" aria-live="polite">
                        {{ authSuccess }}
                    </p>

                    <p class="mode-switch">
                        <template v-if="mode === 'login'">
                            {{ t("pages.auth.noAccount") }}
                            <a href="#" @click.prevent="switchMode('register')">{{ t("pages.auth.registerNow") }}</a>
                        </template>
                        <template v-else>
                            {{ t("pages.auth.hasAccount") }}
                            <a href="#" @click.prevent="switchMode('login')">{{ t("pages.auth.loginNow") }}</a>
                        </template>
                    </p>
                </div>
            </div>
        </section>
    </main>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import LanguageSwitch from "@/components/LanguageSwitch.vue";
import { useLanguange } from "@/stores/language";
import { gopanApi } from "@/api/gopanApi";
import { useSessionStore } from "@/stores/useSession";
import { useRouter } from "vue-router";
type AuthMode = "login" | "register";

const router = useRouter()
const session = useSessionStore()
const mode = ref<AuthMode>("login");
const nickname = ref("");
const account = ref("");
const password = ref("");
const confirmPassword = ref("");
const showPassword = ref(false);
const authError = ref("");
const authSuccess = ref("");
const { t } = useLanguange().getAppI18n()

function switchMode(nextMode: AuthMode) {
    mode.value = nextMode;
    authError.value = "";
    authSuccess.value = "";
    confirmPassword.value = "";
    password.value = ""
    showPassword.value = false;
}

async function submit() {
    authError.value = "";
    authSuccess.value = "";

    if (mode.value === "register") {
        let result;
        try {
            result = await gopanApi.post('/go-pan/v1/public/reg', {
                name: nickname.value,
                account: account.value,
                pwd: password.value
            })
        } catch {
            authError.value = t("pages.auth.registerFailed");
            return;
        }

        if (result.data.code !== 0) {
            authError.value = t("pages.auth.registerFailed");
            return;
        }

        switchMode("login");
        authSuccess.value = t("pages.auth.registerSuccess");
        return;
    }

    if (mode.value === "login") {
        let result;
        try {
            result = await gopanApi.post('/go-pan/v1/public/login', {
                account: account.value,
                pwd: password.value,
                login_type: 1,
                client_type: 'web',
                client_info: navigator.userAgent.toLowerCase()
            })
        } catch {
            authError.value = t("pages.auth.loginFailed");
            return;
        }

        const { code, data } = result.data
        if (code === 0 && data != null) {
            const { token, userInfo } = data;
            const { access_token, refresh_token, expires_in_ms } = token;

            session.setToken({
                access_token: access_token,
                refresh_token: refresh_token,
                expires_in_ms: expires_in_ms,
            })
            session.setUinfo(userInfo)
            router.replace("/pan")
        } else {
            authError.value = t("pages.auth.loginFailed");
        }
    }
}

</script>

<style scoped>
.auth-page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    background: #eef3f8;
    padding: 24px;
}

.auth-shell {
    width: min(1040px, 100%);
    min-height: 620px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    overflow: hidden;
    border-radius: 24px;
    background: white;
    box-shadow: 0 18px 50px rgba(31, 51, 73, 0.14);
}

.brand-panel {
    display: grid;
    place-items: center;
    color: white;
    background: linear-gradient(145deg, #1976d2 0%, #4a90e2 55%, #74a9df 100%);
}

.brand-content {
    max-width: 320px;
    text-align: center;
    padding: 48px 32px;
}

.brand-logo {
    width: 180px;
    height: 180px;
    margin: 0 auto 28px;
    display: grid;
    place-items: center;
    border: 2px dashed rgba(255, 255, 255, 0.72);
    border-radius: 28px;
    background: rgba(255, 255, 255, 0.12);
}

.brand-content h1 {
    margin: 0;
    font-size: 42px;
    line-height: 1.2;
    font-weight: 700;
    letter-spacing: 1px;
}

.brand-content p {
    margin: 14px 0 0;
    font-size: 16px;
    opacity: 0.9;
}

.auth-panel {
    position: relative;
    display: grid;
    place-items: center;
    padding: 72px 56px 48px;
}

.language-control {
    position: absolute;
    bottom: 20px;
    right: 20px;
}

.auth-card {
    width: min(380px, 100%);
}

.auth-card h2 {
    margin: 0;
    color: #24364b;
    font-size: 30px;
    line-height: 1.25;
    font-weight: 700;
}

.auth-subtitle {
    margin: 8px 0 28px;
    color: #718096;
}

.auth-form {
    display: grid;
    gap: 18px;
}

.submit-button {
    height: 48px;
    margin-top: 6px;
    font-size: 16px;
}

.auth-error,
.auth-success {
    margin: 12px 0 0;
    font-size: 14px;
    text-align: center;
}

.auth-error {
    color: #c10015;
}

.auth-success {
    color: #198754;
}

.mode-switch {
    margin: 22px 0 0;
    color: #718096;
    text-align: center;
}

.mode-switch a {
    color: #1976d2;
    font-weight: 600;
    text-decoration: none;
}

.mode-switch a:hover {
    text-decoration: underline;
}

@media (max-width: 767px) {
    .auth-page {
        padding: 16px;
    }

    .auth-shell {
        min-height: min(760px, calc(100vh - 32px));
        grid-template-columns: 1fr;
        grid-template-rows: clamp(150px, 28vh, 220px) 1fr;
        border-radius: 20px;
    }

    .brand-panel {
        align-items: start;
    }

    .brand-content {
        max-width: none;
        width: 100%;
        min-height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 20px 24px 16px;
    }

    .brand-logo {
        width: clamp(72px, 18vw, 112px);
        height: clamp(72px, 18vw, 112px);
        margin: 0 auto 10px;
        border-radius: 20px;
    }

    .brand-logo :deep(.q-icon) {
        font-size: clamp(34px, 8vw, 44px) !important;
    }

    .brand-content h1 {
        font-size: clamp(24px, 7vw, 32px);
    }

    .brand-content p {
        margin-top: 6px;
        font-size: 14px;
    }

    .auth-panel {
        min-height: 0;
        align-content: center;
        padding: 52px 24px 24px;
    }

    .auth-card h2 {
        font-size: 26px;
    }
}

@media (max-width: 380px) {
    .auth-page {
        padding: 8px;
    }

    .auth-shell {
        min-height: calc(100vh - 16px);
        grid-template-rows: clamp(120px, 24vh, 150px) 1fr;
    }

    .brand-content {
        padding: 12px 16px 10px;
    }

    .brand-logo {
        width: 68px;
        height: 68px;
        margin-bottom: 6px;
    }

    .brand-content p {
        display: none;
    }

    .auth-panel {
        align-content: center;
        padding: 48px 16px 16px;
    }
}
</style>