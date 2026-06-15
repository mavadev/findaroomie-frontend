import { renderShell } from "./components/navbar.js";
import { initHomePage } from "./pages/home.js";
import { initLoginPage } from "./pages/login.js";
import { initRegisterPage } from "./pages/register.js";
import { initRoomsPage } from "./pages/rooms.js";
import { initRoomDetailPage } from "./pages/room-detail.js";
import { initProfilePage } from "./pages/profile.js";

const pageControllers = {
  home: initHomePage,
  login: initLoginPage,
  register: initRegisterPage,
  rooms: initRoomsPage,
  "room-detail": initRoomDetailPage,
  profile: initProfilePage
};

async function bootstrap() {
  renderShell();

  const pageName = document.body.dataset.page;
  const pageController = pageControllers[pageName];

  if (!pageController) {
    return;
  }

  await pageController();
}

document.addEventListener("DOMContentLoaded", bootstrap);
