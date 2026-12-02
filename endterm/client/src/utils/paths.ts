export const LINKS = {
  home: "/",
  about: "/about",
  login: "/login",
  signup: "/signup",
  equipment: "/equipment",
  equipmentDetails: (id: number) => `/equipment/${id}`,
  dashboard: "/dashboard",
  kits: "/kits",
  kitNew: "/kits/new",
  kitEdit: (id: number) => `/kits/${id}/edit`,
  rentals: "/rentals",
  profile: "/profile",
  offline: "/offline",
};

export const NAV = [
  { to: LINKS.equipment, label: "Каталог", auth: false },
  { to: LINKS.kits, label: "Комплекты", auth: true },
  { to: LINKS.rentals, label: "Аренды", auth: true },
  { to: LINKS.dashboard, label: "Дашборд", auth: true },
  { to: LINKS.about, label: "О проекте", auth: false },
];
