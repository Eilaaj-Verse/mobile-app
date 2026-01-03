export type DrawerCapableNavigation = {
  toggleDrawer?: () => void;
  getParent?: () => DrawerCapableNavigation | undefined;
};

export function toggleDrawer(navigation?: DrawerCapableNavigation | null) {
  if (!navigation) return false;

  if (typeof navigation.toggleDrawer === "function") {
    navigation.toggleDrawer();
    return true;
  }

  const parent = navigation.getParent?.();
  if (typeof parent?.toggleDrawer === "function") {
    parent.toggleDrawer();
    return true;
  }

  return false;
}

