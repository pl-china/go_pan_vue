<template>
  <q-layout view="hHh lpR fFf">
    <q-header class="bg-primary text-white">
      <q-toolbar>
        <q-btn dense flat round icon="menu" :aria-label="t('layout.navigation.toggle')" @click="toggleLeftDrawer" />

        <q-toolbar-title> go-pan </q-toolbar-title>

        <q-btn dense flat icon="logout" :label="t('layout.navigation.logout')" size="md" class="q-mr-md"
          @click="logout" />
        <LanguageSwitch active-class="language-menu-item--active" />
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above side="left" elevated>
      <div class="q-pa-md" style="max-width: 100%">
        <q-list bordered padding class="rounded-borders text-primary">
          <q-item v-ripple :to="{ path: '/pan' }" active-class="my-menu-link">
            <q-item-section avatar>
              <q-icon name="folder" />
            </q-item-section>

            <q-item-section>{{ t("layout.navigation.pan") }}</q-item-section>
          </q-item>

          <q-item v-ripple :to="{ path: '/transfer' }" active-class="my-menu-link">
            <q-item-section avatar>
              <q-icon name="cloud_sync" />
            </q-item-section>

            <q-item-section>{{
              t("layout.navigation.transfer")
              }}</q-item-section>
          </q-item>
          <q-item v-ripple :to="{ path: '/share' }" active-class="my-menu-link">
            <q-item-section avatar>
              <q-icon name="share" />
            </q-item-section>

            <q-item-section>{{ t("layout.navigation.share") }}</q-item-section>
          </q-item>
          <q-item v-ripple :to="{ path: '/knowledge' }" active-class="my-menu-link">
            <q-item-section avatar>
              <q-icon name="school" />
            </q-item-section>

            <q-item-section>{{ t("layout.navigation.knowledge") }}</q-item-section>
          </q-item>
        </q-list>
      </div>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useLanguange } from "@/stores/language";
import LanguageSwitch from "@/components/LanguageSwitch.vue";
import { gopanApi } from "@/api/gopanApi";
import { useSessionStore } from "@/stores/useSession";
import { useRouter } from "vue-router";
const useSession = useSessionStore();
const router = useRouter();
const leftDrawerOpen = ref(false);
const { t } = useLanguange().getAppI18n()

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value;
}

async function logout() {
  try {
    const result = await gopanApi.post<{ code: number; msg: string }>(
      "/go-pan/v1/user/signout",
      {}
    );
    if (result.data.code !== 0) {
      console.warn("Logout request returned a failure code:", result.data.code);
    }
  } catch (error) {
    console.warn("Logout request failed; clearing the local session.", error);
  } finally {
    useSession.clearSession();
    await router.replace("/login");
  }
}
</script>
<style>
.my-menu-link {
  color: #1565c0;
  background-color: #bdd4fa;
}

.language-menu-item--active {
  color: #1565c0;
  background-color: #e8f0fe;
}
</style>
