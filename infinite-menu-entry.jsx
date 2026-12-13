import { createRoot } from "react-dom/client";
import InfiniteMenu from "./components/InfiniteMenu.jsx";

export function mountInfiniteMenu(element, items, onItemClick, onActiveChange) {
  const root = createRoot(element);
  root.render(
    <InfiniteMenu
      items={items}
      count={15}
      zoom={2.05}
      autoplay={0}
      grayscale={false}
      dim={0.3}
      accentColor="#fff1ce"
      onItemClick={onItemClick}
      onActiveChange={onActiveChange}
      showInfo={false}
    />,
  );
  return () => root.unmount();
}
