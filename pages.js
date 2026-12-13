import { createFlightSky } from "./flight-sky.js";
import { bindMediaGallery, mediaPage } from "./media-gallery.js";

const exhibit = document.querySelector("#exhibit");
const content = document.querySelector("#content");
const navLinks = document.querySelectorAll("nav a");

const milestones = [
  ["2015-11-02", "总装下线", "首架 C919 完成总装，在上海浦东基地下线。", "history-rollout.jpeg"],
  ["2017-05-05", "成功首飞", "C919 完成首次飞行，进入飞行试验阶段。", "history-first-flight.jpg"],
  ["2022-09-29", "适航取证", "中国民航局向 C919 颁发型号合格证。", "history-certification.jpg"],
  ["2022-12-09", "首架交付", "首架 C919 交付中国东方航空。", "history-delivery.png"],
  ["2023-05-28", "商业首航", "C919 从上海虹桥飞抵北京首都国际机场。", "history-commercial-flight.png"],
];

const historyReports = [
  ["140 秒全景展示 C919 总装过程", "https://tv.cctv.com/2015/11/02/VIDE1446469463414157.shtml"],
  ["国产大型客机 C919 首飞成功", "https://tv.cctv.com/2017/05/05/VIDEWO5fljLHcqlixGbIpg8D170505.shtml"],
  ["取证之后，距离商业载客还有哪几步？", "https://tv.cctv.com/2022/09/30/VIDEkPomSxc9S1PvDrGp6bm6220930.shtml"],
  ["全球首架 C919 交付中国东方航空", "https://tv.cctv.com/2022/12/10/VIDENaIUgWFoJYJbRM9hngej221210.shtml"],
  ["C919 大型客机完成首次商业飞行", "https://tv.cctv.com/2023/05/28/VIDEkGzVM02rK12CIprbHC5p230528.shtml"],
];

const historyPage = `
  <article class="content-body history">
    <h1>研制历程</h1>
    <p>拖动时间轴或选择照片，逐站回顾 C919 从总装到商业首航的历程。</p>
    <div class="history-gallery" aria-label="研制节点照片">
      ${milestones.map(([date, title, , photo], index) => `
        <button class="history-card" type="button" data-index="${index}" aria-label="${date} ${title}，查看视频" aria-haspopup="dialog" aria-pressed="false">
          <img src="./assets/${photo}" alt="" draggable="false">
          <b class="history-play" aria-hidden="true">▶</b>
          <span><time datetime="${date}">${date.slice(0, 4)}</time><strong>${title}</strong></span>
        </button>`).join("")}
    </div>
    <div class="history-slider">
      <input type="range" min="0" max="${milestones.length - 1}" step="1" value="0" aria-label="研制时间轴">
      <div class="history-ticks">${milestones.map(([date], index) => `<button type="button" data-index="${index}" aria-label="${date}">${date.slice(0, 4)}<small>${date.slice(5).replace("-", ".")}</small></button>`).join("")}</div>
    </div>
    <section class="history-detail" aria-live="polite">
      <time></time><h2></h2><p></p>
    </section>
    <a class="history-source" href="https://www.comac.cc/cpyzr/c919/" target="_blank" rel="noopener noreferrer">历程资料 · 中国商飞 ↗</a>
    <dialog class="history-video" aria-labelledby="history-video-title">
      <form method="dialog"><button class="history-video-close" aria-label="关闭视频详情" autofocus>×</button></form>
      <img class="history-video-photo" alt="">
      <div class="history-video-copy">
        <p class="history-video-date"></p>
        <h2 id="history-video-title"></h2>
        <p class="history-video-summary"></p>
        <a class="history-video-link" target="_blank" rel="noopener noreferrer">▶ 在央视网观看 ↗</a>
      </div>
    </dialog>
  </article>`;

function bindHistory() {
  const gallery = content.querySelector(".history-gallery");
  const cards = [...gallery.querySelectorAll("button")];
  const slider = content.querySelector(".history-slider input");
  const ticks = [...content.querySelectorAll(".history-ticks button")];
  const detail = content.querySelector(".history-detail");
  const time = detail.querySelector("time");
  const title = detail.querySelector("h2");
  const text = detail.querySelector("p");
  const video = content.querySelector(".history-video");

  function openReport(index) {
    const [date, heading, description, photo] = milestones[index];
    const [reportTitle, url] = historyReports[index];
    video.querySelector(".history-video-photo").src = `./assets/${photo}`;
    video.querySelector(".history-video-date").textContent = `${date.replaceAll("-", ".")} · ${heading}`;
    video.querySelector("h2").textContent = reportTitle;
    video.querySelector(".history-video-summary").textContent = description;
    video.querySelector(".history-video-link").href = url;
    video.showModal();
  }

  function select(index, reveal = false) {
    const [date, heading, description] = milestones[index];
    cards.forEach((card, position) => card.setAttribute("aria-pressed", String(index === position)));
    ticks.forEach((tick, position) => tick.setAttribute("aria-pressed", String(index === position)));
    slider.value = index;
    slider.setAttribute("aria-valuetext", `${date} ${heading}`);
    time.dateTime = date;
    time.textContent = date.replaceAll("-", ".");
    title.textContent = heading;
    text.textContent = description;
    if (reveal && gallery.scrollWidth > gallery.clientWidth) {
      gallery.scrollTo({ left: cards[index].offsetLeft - cards[0].offsetLeft });
    }
  }

  for (const card of cards) {
    const index = Number(card.dataset.index);
    card.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") select(index);
    });
    card.addEventListener("focus", () => select(index, true));
    card.addEventListener("click", () => {
      select(index, true);
      openReport(index);
    });
  }
  for (const tick of ticks) tick.addEventListener("click", () => select(Number(tick.dataset.index), true));
  slider.addEventListener("input", () => select(slider.valueAsNumber, true));
  select(0);
}

const flightPage = `
  <article class="sim-view" tabindex="0" aria-label="C919 驾驶舱，方向键操作侧杆，A 和 D 操作踏板">
    <svg class="sim-cockpit" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><clipPath id="cockpit-windows">
        <path d="M0 110 C42 118 69 135 68 174 L47 434 Q44 468 0 485 Z"/>
        <path d="M169 439 Q165 429 169 406 L193 177 Q200 119 255 117 C424 115 630 120 731 165 Q764 180 770 216 L778 419 Q779 435 774 439 Z"/>
        <path d="M890 439 Q887 429 889 410 L895 222 Q898 178 941 163 C1055 118 1285 115 1414 117 Q1468 119 1475 171 L1501 415 Q1504 431 1500 439 Z"/>
        <path d="M1672 110 C1630 118 1601 135 1602 174 L1623 434 Q1626 468 1672 485 Z"/>
      </clipPath></defs>
      <image href="./assets/cockpit-panorama.png" width="1672" height="941"/>
      <foreignObject width="1672" height="941" clip-path="url(#cockpit-windows)">
        <canvas class="sim-sky"></canvas>
      </foreignObject>
    </svg>
    <div class="sim-hud">
      <div class="sim-title"><h1>C919 驾驶舱</h1><p>巡航姿态练习 · 科普模拟</p></div>
      <div class="sim-readout" aria-label="飞行仪表">
        <output id="bank"></output><output id="pitch"></output><output id="heading"></output><output id="speed"></output>
      </div>
      <button type="button" class="sim-reset">姿态回正</button>
    </div>
    <div class="sim-console">
      <section><h2>侧杆</h2><button type="button" class="sim-stick" aria-label="拖动侧杆，或按方向键"><span></span></button><small>拖动 / 方向键</small></section>
      <section><h2><label for="thrust">推力</label></h2><input id="thrust" type="range" min="0" max="100" value="60"><output id="thrust-value">60%</output></section>
      <section><h2>方向舵踏板</h2><div class="sim-pedals"><button type="button" data-rudder="-1">A · 左</button><button type="button" data-rudder="1">D · 右</button></div><small>按住操作</small></section>
    </div>
  </article>`;

function bindFlight() {
  const view = content.querySelector(".sim-view");
  const sky = createFlightSky(view.querySelector(".sim-sky"));
  const stick = view.querySelector(".sim-stick");
  const thrust = view.querySelector("#thrust");
  const pedals = [...view.querySelectorAll("[data-rudder]")];
  const outputs = Object.fromEntries([...view.querySelectorAll("output")].map(output => [output.id, output]));
  const keys = new Set();
  const keyCodes = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyA", "KeyD"]);
  const axis = (positive, negative) => Number(keys.has(positive)) - Number(keys.has(negative));
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let drag;
  let stickX = 0;
  let stickY = 0;
  let pressedPedal = 0;
  let bank = 0;
  let pitch = 0;
  let heading = 90;
  let speed = 250;
  let lastFrame = performance.now();

  function setStick(event) {
    const bounds = stick.getBoundingClientRect();
    const scale = Math.min(bounds.width, bounds.height) / 2;
    const x = (event.clientX - bounds.left - scale) / scale;
    const y = (event.clientY - bounds.top - scale) / scale;
    const length = Math.max(1, Math.hypot(x, y));
    stickX = x / length;
    stickY = y / length;
  }
  stick.addEventListener("pointerdown", event => {
    if (drag !== undefined || event.button !== 0) return;
    drag = event.pointerId;
    stick.setPointerCapture(drag);
    setStick(event);
  });
  stick.addEventListener("pointermove", event => {
    if (event.pointerId === drag) setStick(event);
  });
  stick.addEventListener("lostpointercapture", () => {
    drag = undefined;
    stickX = stickY = 0;
  });
  for (const pedal of pedals) {
    pedal.addEventListener("pointerdown", event => {
      if (event.button !== 0) return;
      pressedPedal = Number(pedal.dataset.rudder);
      pedal.setPointerCapture(event.pointerId);
    });
    pedal.addEventListener("lostpointercapture", () => {
      if (pressedPedal === Number(pedal.dataset.rudder)) pressedPedal = 0;
    });
    pedal.addEventListener("click", event => {
      if (event.detail === 0) heading += Number(pedal.dataset.rudder) * 2;
    });
  }
  view.addEventListener("keydown", event => {
    if (event.target === thrust || !keyCodes.has(event.code)) return;
    event.preventDefault();
    keys.add(event.code);
  });
  view.addEventListener("keyup", event => keys.delete(event.code));
  view.addEventListener("focusout", event => {
    if (!view.contains(event.relatedTarget)) keys.clear();
  });
  view.querySelector(".sim-reset").addEventListener("click", () => {
    keys.clear();
    stickX = stickY = pressedPedal = bank = pitch = 0;
    heading = 90;
    speed = 250;
    thrust.value = 60;
  });

  function frame(now) {
    if (!view.isConnected) {
      sky.dispose();
      return;
    }
    const dt = Math.min((now - lastFrame) / 1000, .05);
    lastFrame = now;
    const horizontal = drag === undefined ? axis("ArrowRight", "ArrowLeft") : stickX;
    const vertical = drag === undefined ? axis("ArrowUp", "ArrowDown") : stickY;
    const rudder = pressedPedal || axis("KeyD", "KeyA");
    const easing = 1 - Math.exp(-dt * 4);
    bank += (horizontal * 25 - bank) * easing;
    pitch += (vertical * 12 - pitch) * easing;
    heading = (heading + (rudder * 12 + bank * .24) * dt + 360) % 360;
    speed += (160 + thrust.valueAsNumber * 1.5 - speed) * dt;
    stick.style.setProperty("--stick-x", horizontal * 23 + "px");
    stick.style.setProperty("--stick-y", vertical * 23 + "px");
    if (reducedMotion.matches) sky.render(0, 0, 90);
    else sky.render(bank, pitch, heading);
    for (const pedal of pedals) pedal.dataset.active = String(Number(pedal.dataset.rudder) === rudder);
    const readings = { bank: `横滚 ${Math.round(bank)}°`, pitch: `俯仰 ${Math.round(pitch)}°`, heading: `航向 ${String(Math.round(heading) % 360).padStart(3, "0")}°`, speed: `空速 ${Math.round(speed)} kt`, "thrust-value": `${thrust.value}%` };
    for (const [name, reading] of Object.entries(readings)) {
      if (outputs[name].textContent !== reading) outputs[name].textContent = reading;
    }
    requestAnimationFrame(frame);
  }
  view.focus({ preventScroll: true });
  requestAnimationFrame(frame);
}

let disposeMedia;

function showPage() {
  disposeMedia?.();
  disposeMedia = undefined;
  const page = location.hash.slice(1);
  const pages = { history: historyPage, flight: flightPage, media: mediaPage };
  const hasContent = Object.hasOwn(pages, page);
  exhibit.dataset.page = hasContent ? "content" : "model";
  content.dataset.section = page;
  content.hidden = !hasContent;
  content.innerHTML = hasContent ? pages[page] : "";
  content.scrollTop = 0;
  const active = hasContent || page === "structure" ? page : "explore";
  for (const link of navLinks) {
    if (link.hash === `#${active}`) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (page === "flight") bindFlight();
  if (page === "history") bindHistory();
  if (page === "media") disposeMedia = bindMediaGallery(content);
}

document.querySelector("#brand").addEventListener("click", () => {
  if (location.hash !== "#explore") location.hash = "explore";
  else document.querySelector("#reset").click();
});
window.addEventListener("hashchange", showPage);
showPage();
