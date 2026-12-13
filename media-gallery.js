const origin = "https://www.comac.cc";
const items = [
  ["2026.12.07_c919", "C919 以在役运营身份亮相中国航展", "2026.12.07", "png"],
  ["2026.11.5_c919", "C919 首次在大湾区执飞 SAF 航班", "2026.11.05", "png"],
  ["2023.5.28_c919", "C919 圆满完成首次商业飞行", "2023.05.28", "jpg"],
  ["2022.11.15_hangzhan", "C919 在第十四届中国航展获签订单", "2022.11.15", "jpg"],
  ["2022.7.25_c919", "C919 完成全部试飞任务", "2022.07.25", "png"],
].map(([id, title, date, extension], index) => ({
  title,
  description: `${date} · 央视新闻 / 中国商飞 · 720p`,
  image: `./assets/news-cover-${index}.${extension}`,
  video: `${origin}/video/${id}.mp4`,
}));

export const mediaPage = `
  <article class="content-body media-exhibit" aria-label="新闻影像">
    <p class="media-hint">拖动影像球或用方向键浏览，点击封面播放。</p>
    <div class="media-stage">
      <div class="media-feature">
        <h1 class="media-feature-title"></h1>
        <button class="media-watch" type="button">▶ 播放视频</button>
      </div>
      <div class="media-orbit"></div>
    </div>
    <details class="media-list"><summary>全部视频</summary>
      ${items.map((item, index) => `<button type="button" data-video="${index}">▶ ${item.title}</button>`).join("")}
    </details>
    <dialog class="media-player" aria-labelledby="media-player-title">
      <div><h2 id="media-player-title"></h2><form method="dialog"><button aria-label="关闭播放器" autofocus>×</button></form></div>
      <video controls playsinline preload="none" aria-label="新闻视频"></video>
      <p role="status"></p>
    </dialog>
  </article>`;

export function bindMediaGallery(content) {
  const orbit = content.querySelector(".media-orbit");
  const list = content.querySelector(".media-list");
  const dialog = content.querySelector(".media-player");
  const video = dialog.querySelector("video");
  const status = dialog.querySelector("[role='status']");
  const title = content.querySelector(".media-feature-title");
  const watch = content.querySelector(".media-watch");
  let current = items[0];
  let disposed = false;
  let unmount;

  function play(item) {
    dialog.querySelector("h2").textContent = item.title;
    status.textContent = "";
    video.poster = item.image;
    video.src = item.video;
    dialog.showModal();
    video.play().catch(() => {});
  }

  function closeVideo() {
    video.pause();
    video.removeAttribute("src");
    video.load();
  }

  function select(item) {
    current = item;
    title.textContent = item.title;
  }

  select(current);
  watch.addEventListener("click", () => play(current));
  for (const button of list.querySelectorAll("button")) {
    button.addEventListener("click", () => play(items[Number(button.dataset.video)]));
  }
  video.addEventListener("error", () => {
    if (video.hasAttribute("src")) status.textContent = "片源暂时无法加载，请关闭后重试。";
  });
  dialog.addEventListener("close", closeVideo);
  if (document.createElement("canvas").getContext("webgl2")) {
    import("./infinite-menu.bundle.js").then(({ mountInfiniteMenu }) => {
      if (!disposed) unmount = mountInfiniteMenu(orbit, items, play, select);
    }).catch(() => {
      if (!disposed) {
        orbit.hidden = true;
        list.open = true;
      }
    });
  } else {
    orbit.hidden = true;
    list.open = true;
  }

  return () => {
    disposed = true;
    unmount?.();
    if (dialog.open) dialog.close();
    closeVideo();
  };
}
