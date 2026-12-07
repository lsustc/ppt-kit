const choices = document.querySelectorAll("nav a");
choices.forEach((choice, index) => {
  choice.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const slide = document.querySelector("#slide");
    slide.src = choice.href;
    slide.alt = choice.textContent + "原图";
    document.querySelector("#full").href = choice.href;
    document.querySelector("#counter").textContent = "0" + (index + 1) + " / 04";
    choices.forEach(item => item.removeAttribute("aria-current"));
    choice.setAttribute("aria-current", "true");
  });
});

const offerActions = {affiliate: "看工具", drive: "去领取", upgrade: "看详情"};

function offerCard(kind, offer) {
  const {label, note, url, disclosure = ""} = offer ?? {};
  if (![label, note, url].every(value => typeof value === "string" && value.trim())) return;
  if (typeof disclosure !== "string" || (kind !== "upgrade" && !disclosure.trim())) return;
  if (!/^https:\/\/[^\s/\\?#]+(?:[/?#][^\s\\]*)?$/i.test(url)) return;
  try { new URL(url); } catch { return; }

  const card = document.createElement("li");
  const title = document.createElement("strong");
  title.textContent = label;
  const detail = document.createElement("p");
  detail.textContent = note;
  const action = document.createElement("a");
  action.href = url;
  action.target = "_blank";
  action.rel = kind === "upgrade" ? "noopener noreferrer" : "sponsored noopener noreferrer";
  action.textContent = offerActions[kind];
  action.setAttribute("aria-label", action.textContent + " · " + label);
  card.append(title, detail, action);
  if (disclosure.trim()) {
    const finePrint = document.createElement("small");
    finePrint.textContent = disclosure;
    card.append(finePrint);
  }
  return card;
}

async function showOffers() {
  const response = await fetch("./links.json", {cache: "no-store"});
  if (!response.ok) return;
  const config = await response.json();
  const section = document.querySelector("#offers");
  const list = section.querySelector("ul");
  for (const kind of Object.keys(offerActions)) {
    const entries = config?.[kind];
    for (const offer of Array.isArray(entries) ? entries : [entries]) {
      const card = offerCard(kind, offer);
      if (card) list.append(card);
    }
  }
  section.hidden = !list.childElementCount;
}
if (location.protocol !== "file:") showOffers().catch(() => {});
