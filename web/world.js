// Local preferences only. Never persist the suggested country.
(function () {
  "use strict";
  const languages = ArcadeText.picker;
  const groups = [
    [
      ["SG", "Singapore", "en"],
      ["MY", "Malaysia", "ms"],
      ["ID", "Indonesia", "id"],
      ["TH", "Thailand", "th"],
      ["VN", "Vietnam", "vi"],
      ["PH", "Philippines", "en"],
      ["IN", "India", "en"],
      ["JP", "Japan", "ja"],
      ["KR", "South Korea", "ko"],
      ["HK", "Hong Kong", "zh"],
      ["TW", "Taiwan", "zh"],
      ["AE", "United Arab Emirates", "ar"],
      ["SA", "Saudi Arabia", "ar"],
    ],
    [
      ["GB", "United Kingdom", "en"],
      ["FR", "France", "fr"],
      ["DE", "Germany", "de"],
      ["ES", "Spain", "es"],
      ["IT", "Italy", "it"],
      ["NL", "Netherlands", "en"],
      ["PT", "Portugal", "pt"],
      ["IE", "Ireland", "en"],
    ],
    [
      ["US", "United States", "en"],
      ["CA", "Canada", "en"],
      ["MX", "Mexico", "es"],
      ["BR", "Brazil", "pt"],
      ["AR", "Argentina", "es"],
      ["CO", "Colombia", "es"],
      ["CL", "Chile", "es"],
    ],
  ];
  const app = "forkade";
  const doc = document,
    root = doc.documentElement;
  function start() {
    const key = "world_v1";
    function read() {
      let value;
      try {
        value = doc.cookie
          .split("; ")
          .find((c) => c.startsWith(key + "="))
          ?.slice(key.length + 1);
      } catch {}
      try {
        value ||= localStorage.getItem(key);
      } catch {}
      return value || "";
    }
    const codes = Object.keys(languages);
    const countries = groups.flat();
    const validCountry = (code) =>
      countries.some((v) => v[0] === code) || code === "XX";
    const [saved, country] = read().split(".");
    const lang = codes.includes(saved) ? saved : root.lang.split("-")[0];
    const current = codes.includes(lang) ? lang : "en";
    const region = validCountry(country) ? country : "SG";
    const labels = languages[current];
    const locale = current === "zh" ? "zh-CN" : current;
    const [
      name,
      title,
      save,
      saving,
      savedLabel,
      ,
      keep,
      search,
      countryLabel,
      languageLabel,
      asia,
      europe,
      americas,
      other,
      legalNote,
      privacy,
      close,
      error,
    ] = labels;
    const names = new Intl.DisplayNames(locale, { type: "region" });
    const place = (cc) => (cc === "XX" ? other : names.of(cc) || cc);
    const url = () => location.pathname;
    const legal = () =>
      /(^|\/)(terms|privacy|guidelines|delete)(\.html)?(\/|$)/.test(
        url(),
      );
    const remember = (l, c) => {
      const value = l + "." + c;
      const attrs =
        "; path=/; max-age=31536000; SameSite=Lax" +
        (location.protocol === "https:" ? "; Secure" : "");
      try {
        localStorage.setItem(key, value);
      } catch {}
      try {
        doc.cookie = key + "=" + value + attrs;

      } catch {}
      return read() === value;
    };
    const el = (tag, cls, text) => {
      const n = doc.createElement(tag);
      if (cls) n.className = cls;
      if (text) n.textContent = text;
      return n;
    };
    const button = (cls, label, action) => {
      const b = el("button", cls, label);
      b.type = "button";
      b.onclick = action;
      return b;
    };
    const tile = (code) => {
      const n = el("span", "wl-tile", code.toUpperCase());
      n.dir = "ltr";
      n.setAttribute("aria-hidden", "true");
      return n;
    };
    const icon = (path) => {
      const svg = doc.createElementNS("http://www.w3.org/2000/svg", "svg"),
        p = doc.createElementNS(svg.namespaceURI, "path");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("aria-hidden", "true");
      p.setAttribute("d", path);
      svg.append(p);
      return svg;
    };
    const globe = () =>
      icon(
        "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18",
      );
    const wrap = () => {
      const n = el("div", "wl wl-" + app);
      n.lang = locale;
      n.dir = current === "ar" ? "rtl" : "ltr";
      return n;
    };
    let busy = false;
    async function commit(l, c, b) {
      if (busy) return;
      busy = true;
      b.disabled = true;
      b.textContent = saving;
      await new Promise((r) => setTimeout(r, 240));
      if (!remember(l, c)) {
        b.disabled = false;
        b.textContent = error;
        busy = false;
        return;
      }
      b.textContent = savedLabel;
      await new Promise((r) => setTimeout(r, 520));
      sheet.close();
      suggestion?.remove();
      location.reload();
    }
    const sheet = el("dialog", "wl wl-sheet wl-" + app);
    sheet.dir = current === "ar" ? "rtl" : "ltr";
    sheet.lang = locale;
    sheet.setAttribute("aria-label", title);
    const head = el("div", "wl-title"),
      dismiss = button("wl-x", "", () => {
        if (!busy) sheet.close();
      });
    dismiss.setAttribute("aria-label", close);
    dismiss.append(icon("M6 6l12 12M18 6 6 18"));
    head.append(el("strong", "", title), dismiss);
    const input = el("input", "wl-input");
    input.placeholder = search;
    input.type = "search";
    input.setAttribute("aria-label", search);
    const bar = el("div", "wl-tabs"),
      list = el("div", "wl-list"),
      foot = el("div", "wl-foot");
    let draftLang, draftCountry, tab;
    const tabs = [countryLabel, languageLabel].map((text, i) =>
      button("wl-tab", text, () => changeTab(i)),
    );
    bar.append(...tabs);
    const submit = button("wl-main", save, () =>
      commit(draftLang, draftCountry, submit),
    );
    submit.setAttribute("aria-live", "polite");
    foot.append(submit);
    sheet.append(head, input, bar, list, foot);
    doc.body.append(sheet);
    sheet.oncancel = (e) => {
      if (busy) e.preventDefault();
    };
    sheet.onclick = (e) => {
      if (
        e.target === sheet &&
        e.clientY < sheet.getBoundingClientRect().top &&
        !busy
      )
        sheet.close();
    };
    function draw() {
      const q = input.value.trim().toLocaleLowerCase(locale);
      list.replaceChildren();
      const section = (heading, items) => {
        const section = el("div", "");
        if (heading) section.append(el("strong", "wl-region", heading));
        for (const [code, en, l] of items) {
          const label = tab ? languages[code][0] : place(code);
          if (
            ![label, code, en, languages[l][0]]
              .join(" ")
              .toLocaleLowerCase(locale)
              .includes(q)
          )
            continue;
          const active = code === (tab ? draftLang : draftCountry);
          const row = button("wl-choice", "", () => {
            if (tab) draftLang = code;
            else {
              draftCountry = code;
              draftLang = l;
            }
            const y = list.scrollTop;
            draw();
            list.scrollTop = y;
            list
              .querySelector("[aria-pressed=true]")
              ?.focus({ preventScroll: true });
          });
          row.setAttribute("aria-pressed", String(active));
          const desc = el("span", "wl-desc");
          const b = el("b", "", label);
          b.dir = "auto";
          desc.append(b);
          if (!tab) {
            const sub = el("small", "", languages[l][0]);
            sub.dir = "auto";
            desc.append(sub);
          }
          row.append(tile(code), desc);
          if (active) row.append(icon("m5 12 4 4L19 6"));
          section.append(row);
        }
        if (section.querySelector("button")) list.append(section);
      };
      if (tab)
        section(
          "",
          codes.map((l) => [l, languages[l][18], l]),
        );
      else {
        groups.forEach((g, i) => section([asia, europe, americas][i], g));
        section("", [["XX", "Another country", "en"]]);
      }
      if (!list.childElementCount) list.append(el("p", "wl-info", labels[19]));
      list.append(el("p", "wl-info", privacy));
    }
    function changeTab(i) {
      tab = i;
      input.value = "";
      tabs.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
      draw();
      list.scrollTop = 0;
    }
    input.oninput = draw;
    function open() {
      if (busy || sheet.open) return;
      draftLang = current;
      draftCountry = region;
      changeTab(0);
      sheet.showModal();
      dismiss.focus({ preventScroll: true });
    }
    doc.addEventListener("click", (e) => {
      if (e.target.closest?.("[data-world-open]")) {
        e.preventDefault();
        open();
      }
    });
    function makeRow() {
      const box = wrap(),
        row = button("wl-choice wl-launch", "", open);
      const t = tile("");
      t.append(globe());
      const desc = el("span", "wl-desc");
      desc.append(
        el("b", "", title),
        el("small", "", name + " · " + place(region)),
      );
      row.append(t, desc, icon("m9 6 6 6-6 6"));
      box.append(row);
      return box;
    }
    let suggestion;
    async function offer() {
      if (saved || legal() || !codes.includes(lang)) return;
      let guess;
      try {
        if (app === "remindbot")
          guess = doc.querySelector('meta[name="language-region"]')?.content;
        else {
          const response = await fetch("/api/language-hint", {
            cache: "no-store",
            credentials: "omit",
            referrerPolicy: "no-referrer",
          });
          if (!response.ok) return;
          guess = (await response.json()).country;
        }
      } catch {
        return;
      }
      if (!guess || read() || legal()) return;
      const suggested = countries.find((v) => v[0] === guess)?.[2] || "en";
      if (current === suggested) return;
      suggestion = wrap();
      suggestion.classList.add("wl-offer");
      const top = el("div", "wl-top"),
        copy = el("div", "wl-desc"),
        question = el("b", "", languages[suggested][5]);
      question.lang = suggested;
      question.dir = "auto";
      copy.append(question, el("small", "", privacy));
      top.append(tile(guess), copy);
      const actions = el("div", "wl-actions");
      const stay = button("wl-alt", keep + " " + name, () =>
        commit(current, region, stay),
      );
      const use = button("wl-main", languages[suggested][0], () =>
        commit(suggested, region, use),
      );
      use.lang = suggested;
      actions.append(stay, use);
      suggestion.append(top, actions);
      const target =
        doc.querySelector("[data-world-offer]") ||
        doc.querySelector("#pf-home") ||
        doc.body;
      target.prepend(suggestion);
    }
    function mount() {
      for (const slot of doc.querySelectorAll("[data-world-row]:empty"))
        slot.append(makeRow());
      const legalBody =
        doc.querySelector("[data-world-legal]") ||
        (legal() ? doc.querySelector("main,article") : null);
      if (legalBody && !legalBody.querySelector(".wl-legal")) {
        const note = wrap();
        note.classList.add("wl-legal");
        note.textContent = legalNote;
        legalBody.setAttribute("lang", "en");
        legalBody.setAttribute("dir", "ltr");
        legalBody.setAttribute("translate", "no");
        legalBody.prepend(note);
      }
    }
    mount();
    if (location.protocol !== "file:" && !window.ForkadeOffline) offer();
  }
  start();
})();
