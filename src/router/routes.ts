import type { RouteRecordRaw } from "vue-router";
import Home from "@/layouts/MainLayout.vue"
import Pan from "@/pages/Pan.vue"
import Transfer from "@/pages/Transfer.vue";
import Share from "@/pages/Share.vue";
import Login from "@/pages/login.vue";
import Knowledge from "@/pages/Knowledge.vue";
const routes: RouteRecordRaw[] = [
  {
    path: "/login",
    component: Login
  },
  {
    path: "/",
    component: Home,
    children: [{
      path: "transfer",
      component: Transfer
    },
    {
      path: "pan",
      component: Pan
    }
      ,
    {
      path: "share",
      component: Share
    }, {
      path: "knowledge",
      component: Knowledge
    }
    ]
  },


];

export default routes 
