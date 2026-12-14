import { createRouter, createWebHistory } from "vue-router";

import Home from "../views/Home.vue";
import Blog from "../views/Blog.vue";
import Rooms from "../views/Rooms.vue";
import RoomDetail from "../views/RoomDetail.vue";
import Contact from "../views/Contact.vue";
import SignIn from "../views/SignIn.vue";
import SignUp from "../views/SignUp.vue";
import Booking from "../views/Booking.vue";
import UserProfile from "../views/UserProfile.vue";
import store from "../store";
import AdminLayout from "../admin/AdminLayout.vue";
import AdminDashboard from "../admin/views/Dashboard.vue";
import AdminRooms from "../admin/views/Rooms.vue";
import AdminLocations from "../admin/views/Locations.vue";
import AdminUsers from "../admin/views/Users.vue";
import AdminBookings from "../admin/views/Bookings.vue";

const routes = [
  {
    path: "/",
    name: "Home",
    component: Home,
  },
  {
    path: "/blog",
    name: "Blog",
    component: Blog,
  },
  {
    path: "/rooms/:locationId?",
    name: "Rooms",
    component: Rooms,
  },
  {
    path: "/room-detail/:roomId",
    name: "RoomDetail",
    component: RoomDetail,
  },
  {
    path: "/contact",
    name: "Contact",
    component: Contact,
  },
  {
    path: "/sign-in",
    name: "SignIn",
    component: SignIn,
  },
  {
    path: "/sign-up",
    name: "SignUp",
    component: SignUp,
  },
  {
    path: "/booking/:roomId",
    name: "Booking",
    component: Booking,
    meta: { requiresAuth: true },
  },
  {
    path: "/user-profile/:userId",
    name: "UserProfile",
    component: UserProfile,
    meta: { requiresAuth: true },
  },
  {
    path: "/admin",
    component: AdminLayout,
    meta: { adminArea: true },
    children: [
      {
        path: "",
        name: "AdminDashboard",
        component: AdminDashboard,
      },
      {
        path: "rooms",
        name: "AdminRooms",
        component: AdminRooms,
      },
      {
        path: "locations",
        name: "AdminLocations",
        component: AdminLocations,
      },
      {
        path: "users",
        name: "AdminUsers",
        component: AdminUsers,
      },
      {
        path: "bookings",
        name: "AdminBookings",
        component: AdminBookings,
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
  linkActiveClass: "current",
  scrollBehavior() {
    return { top: 0 };
  },
});

router.beforeEach((to) => {
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth);
  const requiresAdmin = to.matched.some((record) => record.meta.adminArea);
  const userLogin = store.state.auth.userLogin;
  const isAuthenticated = Boolean(
    userLogin && userLogin.token && userLogin.user
  );

  if (requiresAdmin) {
    if (!isAuthenticated) {
      return { name: "SignIn" };
    }
    if (userLogin.user.type !== "ADMIN") {
      return { name: "Home" };
    }
  }

  if (requiresAuth && !isAuthenticated) {
    return { name: "SignIn" };
  }
  return true;
});

export default router;
