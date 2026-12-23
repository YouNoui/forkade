// Local preferences only. Never persist the suggested country.
(function () {
  "use strict";
  const languages = {
    en: [
      "English",
      "Language and country",
      "Save",
      "Saving…",
      "Saved",
      "Use English?",
      "Keep",
      "Search",
      "Country",
      "Language",
      "Asia",
      "Europe",
      "Americas",
      "Another country",
      "The English text applies.",
      "We use a country estimate once to suggest a language. We never store or track the estimate.",
      "Close",
      "Could not save. Try again.",
      "English",
      "No matches",
    ],
    ms: [
      "Bahasa Melayu",
      "Bahasa dan negara",
      "Simpan",
      "Menyimpan…",
      "Disimpan",
      "Guna Bahasa Melayu?",
      "Kekal",
      "Cari",
      "Negara",
      "Bahasa",
      "Asia",
      "Eropah",
      "Amerika",
      "Negara lain",
      "Teks bahasa Inggeris yang terpakai.",
      "Kami menganggarkan negara sekali untuk mencadangkan bahasa. Anggaran ini tidak disimpan atau dijejaki.",
      "Tutup",
      "Tidak dapat disimpan. Cuba lagi.",
      "Malay",
      "Tiada hasil",
    ],
    id: [
      "Bahasa Indonesia",
      "Bahasa dan negara",
      "Simpan",
      "Menyimpan…",
      "Tersimpan",
      "Pakai Bahasa Indonesia?",
      "Tetap",
      "Cari",
      "Negara",
      "Bahasa",
      "Asia",
      "Eropa",
      "Amerika",
      "Negara lain",
      "Teks bahasa Inggris yang berlaku.",
      "Kami memperkirakan negara sekali untuk menyarankan bahasa. Perkiraan ini tidak disimpan atau dilacak.",
      "Tutup",
      "Gagal menyimpan. Coba lagi.",
      "Indonesian",
      "Tidak ada hasil",
    ],
    zh: [
      "中文",
      "语言和国家",
      "保存",
      "正在保存…",
      "已保存",
      "使用中文？",
      "保持不变",
      "搜索",
      "国家或地区",
      "语言",
      "亚洲",
      "欧洲",
      "美洲",
      "其他国家或地区",
      "以英文文本为准。",
      "我们仅估算一次所在国家或地区来推荐语言，不会保存或跟踪此信息。",
      "关闭",
      "保存失败，请重试。",
      "Chinese",
      "没有匹配项",
    ],
    ja: [
      "日本語",
      "言語と国",
      "保存",
      "保存中…",
      "保存しました",
      "日本語で表示しますか？",
      "そのまま",
      "検索",
      "国・地域",
      "言語",
      "アジア",
      "ヨーロッパ",
      "南北アメリカ",
      "その他の国・地域",
      "英語の原文が適用されます。",
      "言語の提案のために一度だけ国を推定します。推定結果は保存も追跡もしません。",
      "閉じる",
      "保存できませんでした。もう一度お試しください。",
      "Japanese",
      "見つかりません",
    ],
    ko: [
      "한국어",
      "언어 및 국가",
      "저장",
      "저장 중…",
      "저장됨",
      "한국어로 볼까요?",
      "그대로",
      "검색",
      "국가",
      "언어",
      "아시아",
      "유럽",
      "아메리카",
      "기타 국가",
      "영문 원본이 적용됩니다.",
      "언어 추천을 위해 한 번만 국가를 추정합니다. 추정 결과를 저장하거나 추적하지 않습니다.",
      "닫기",
      "저장하지 못했습니다. 다시 시도하세요.",
      "Korean",
      "검색 결과 없음",
    ],
    th: [
      "ไทย",
      "ภาษาและประเทศ",
      "บันทึก",
      "กำลังบันทึก…",
      "บันทึกแล้ว",
      "ใช้ภาษาไทยไหม",
      "คงเดิม",
      "ค้นหา",
      "ประเทศ",
      "ภาษา",
      "เอเชีย",
      "ยุโรป",
      "อเมริกา",
      "ประเทศอื่น",
      "ให้ยึดข้อความภาษาอังกฤษเป็นหลัก",
      "เราประเมินประเทศเพียงครั้งเดียวเพื่อแนะนำภาษา โดยไม่เก็บหรือติดตามผลการประเมิน",
      "ปิด",
      "บันทึกไม่ได้ ลองอีกครั้ง",
      "Thai",
      "ไม่พบผลลัพธ์",
    ],
    vi: [
      "Tiếng Việt",
      "Ngôn ngữ và quốc gia",
      "Lưu",
      "Đang lưu…",
      "Đã lưu",
      "Dùng tiếng Việt?",
      "Giữ nguyên",
      "Tìm kiếm",
      "Quốc gia",
      "Ngôn ngữ",
      "Châu Á",
      "Châu Âu",
      "Châu Mỹ",
      "Quốc gia khác",
      "Bản tiếng Anh có hiệu lực.",
      "Chúng tôi chỉ ước đoán quốc gia một lần để gợi ý ngôn ngữ, không lưu hay theo dõi kết quả.",
      "Đóng",
      "Không lưu được. Hãy thử lại.",
      "Vietnamese",
      "Không tìm thấy",
    ],
    ar: [
      "العربية",
      "اللغة والبلد",
      "حفظ",
      "جارٍ الحفظ…",
      "تم الحفظ",
      "استخدام العربية؟",
      "إبقاء",
      "بحث",
      "البلد",
      "اللغة",
      "آسيا",
      "أوروبا",
      "الأمريكتان",
      "بلد آخر",
      "النص الإنجليزي هو المعتمد.",
      "نقدّر بلدك مرة واحدة لاقتراح لغة. لا نخزّن هذا التقدير ولا نتتبعه.",
      "إغلاق",
      "تعذّر الحفظ. حاول مرة أخرى.",
      "Arabic",
      "لا توجد نتائج",
    ],
    fr: [
      "Français",
      "Langue et pays",
      "Enregistrer",
      "Enregistrement…",
      "Enregistré",
      "Passer en français ?",
      "Garder",
      "Rechercher",
      "Pays",
      "Langue",
      "Asie",
      "Europe",
      "Amériques",
      "Autre pays",
      "Le texte anglais fait foi.",
      "Nous estimons votre pays une seule fois pour suggérer une langue. Cette estimation n’est ni conservée ni suivie.",
      "Fermer",
      "Échec de l’enregistrement. Réessayez.",
      "French",
      "Aucun résultat",
    ],
    de: [
      "Deutsch",
      "Sprache und Land",
      "Speichern",
      "Wird gespeichert…",
      "Gespeichert",
      "Auf Deutsch anzeigen?",
      "Behalten",
      "Suchen",
      "Land",
      "Sprache",
      "Asien",
      "Europa",
      "Amerika",
      "Anderes Land",
      "Der englische Text ist maßgeblich.",
      "Wir schätzen das Land einmal für einen Sprachvorschlag. Wir speichern oder verfolgen diese Schätzung nicht.",
      "Schließen",
      "Speichern fehlgeschlagen. Bitte erneut versuchen.",
      "German",
      "Keine Treffer",
    ],
    es: [
      "Español",
      "Idioma y país",
      "Guardar",
      "Guardando…",
      "Guardado",
      "¿Usar español?",
      "Mantener",
      "Buscar",
      "País",
      "Idioma",
      "Asia",
      "Europa",
      "América",
      "Otro país",
      "Prevalece el texto en inglés.",
      "Estimamos tu país una vez para sugerir un idioma. No guardamos ni rastreamos esa estimación.",
      "Cerrar",
      "No se pudo guardar. Inténtalo de nuevo.",
      "Spanish",
      "Sin resultados",
    ],
    pt: [
      "Português",
      "Idioma e país",
      "Salvar",
      "Salvando…",
      "Salvo",
      "Usar português?",
      "Manter",
      "Buscar",
      "País",
      "Idioma",
      "Ásia",
      "Europa",
      "Américas",
      "Outro país",
      "O texto em inglês prevalece.",
      "Estimamos seu país uma vez para sugerir um idioma. Não guardamos nem rastreamos essa estimativa.",
      "Fechar",
      "Não foi possível salvar. Tente de novo.",
      "Portuguese",
      "Nenhum resultado",
    ],
    it: [
      "Italiano",
      "Lingua e paese",
      "Salva",
      "Salvataggio…",
      "Salvato",
      "Usare l’italiano?",
      "Mantieni",
      "Cerca",
      "Paese",
      "Lingua",
      "Asia",
      "Europa",
      "Americhe",
      "Altro paese",
      "Fa fede il testo inglese.",
      "Stimiamo il paese una sola volta per suggerire una lingua. Non salviamo né tracciamo la stima.",
      "Chiudi",
      "Salvataggio non riuscito. Riprova.",
      "Italian",
      "Nessun risultato",
    ],
  };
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
  const has = (map, key) => Object.prototype.hasOwnProperty.call(map, key);
  function message(messages, english) {
    return has(messages, english) && messages[english]?.trim()
      ? messages[english]
      : english;
  }
  function applyLocale(root, language) {
    root.lang = language === "zh" ? "zh-CN" : language;
    root.dir = language === "ar" ? "rtl" : "ltr";
  }
  if (typeof document === "undefined") {
    if (typeof module !== "undefined")
      module.exports = { message, applyLocale };
    return;
  }
  const doc = document,
    root = doc.documentElement;
  // Allow streamed pages to finish hydration before changing text or adding controls.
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
      /(^|\/)(terms|privacy|terms-of-use|privacy-policy)(\.html)?(\/|$)/.test(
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
        if (app === "breekit")
          doc.cookie =
            "breek_locale=" +
            (l === "zh" ? "zh-CN" : l === "vi" ? "en" : l) +
            attrs;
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
    // Translate only exact public UI messages. Preserve DOM nodes, form values,
    // event handlers and accessible names. Dynamic copy is processed on insertion.
    let messages = null;
    const skip =
      '.wl,script,style,noscript,svg,canvas,code,pre,textarea,template,[translate=no],[contenteditable],[data-user-content],[data-world-open],.me-identity,.profile-name,.child-name,.username,.nickname,[data-user-name],[data-price],.amount,[data-amount],.notranslate,.languages,.task-title,.message-body,.message-content,.chat-message,.reminder-name,.user-name,.profile-bio,.kid-name,.display-name,.note-text,.bubble-text,[dir="auto"] bdi';
    const translated = new WeakMap();
    const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
    const timeFormat = new Intl.DateTimeFormat(locale, { timeStyle: "short" });
    const numberFormat = new Intl.NumberFormat(locale);
    // Format only recognised interface patterns. Never send the interpolated values anywhere.
    function dynamic(key) {
      const tr = (k) => message(messages, k),
        num = (n) => numberFormat.format(Number(n));
      let m;
      if ((m = key.match(/^(\d{1,2}):(\d\d)(am|pm)$/i))) {
        const hour =
          (Number(m[1]) % 12) + (m[3].toLowerCase() === "pm" ? 12 : 0);
        return timeFormat.format(new Date(2000, 0, 1, hour, Number(m[2])));
      }
      if (
        (m = key.match(
          /^(?:(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday) )?(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)(?: (\d{4}))?$/,
        ))
      ) {
        const month = "JanFebMarAprMayJunJulAugSepOctNovDec".indexOf(m[3]) / 3;
        const d = new Date(
          Number(m[4]) || new Date().getFullYear(),
          month,
          Number(m[2]),
          12,
        );
        const label = d.toLocaleDateString(locale, {
          day: "numeric",
          month: "short",
          year: m[4] ? "numeric" : undefined,
        });
        if (!m[1]) return label;
        const day = [
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ].indexOf(m[1]);
        return (
          new Date(2023, 0, 1 + day).toLocaleDateString(locale, {
            weekday: "long",
          }) +
          " " +
          label
        );
      }
      const month =
        "January February March April May June July August September October November December"
          .split(" ")
          .indexOf(key);
      if (month >= 0)
        return new Date(2026, month, 1).toLocaleDateString(locale, {
          month: "long",
        });
      if (key === "Live · now")
        return (
          tr("Live") +
          " · " +
          new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(
            0,
            "second",
          )
        );
      if ((m = key.match(/^Live · (\d+)s ago$/)))
        return (
          tr("Live") +
          " · " +
          new Intl.RelativeTimeFormat(locale, { style: "short" }).format(
            -Number(m[1]),
            "second",
          )
        );
      if (app === "marblepot" && (m = key.match(/^all (\d+)$/)))
        return tr("all") + " " + num(m[1]);
      if (
        (m = key.match(
          /^(\d+) (things need you|days in a row|new messages|cores)( · stored on this device)?$/,
        ))
      )
        return (
          num(m[1]) +
          " " +
          tr(m[2]) +
          (m[3] ? " · " + tr("stored on this device") : "")
        );
      if (app === "nestunio") {
        if ((m = key.match(/^(.*) · (\d+) tenants$/)))
          return m[1] + " · " + num(m[2]) + " " + tr("tenants");
        if ((m = key.match(/^(.+) is late$/)))
          return m[1] + " · " + tr("is late");
        if (
          (m = key.match(
            /^Room (\d+) · (?:(S\$[\d,.]+) · )?(was due|reported) (\d+ [A-Z][a-z]{2})$/,
          ))
        )
          return (
            tr("Room") +
            " " +
            num(m[1]) +
            " · " +
            (m[2] ? "\u2066" + m[2] + "\u2069 · " : "") +
            tr(m[3]) +
            " " +
            dynamic(m[4])
          );
      }
      if (
        app === "riskmateria" &&
        (m = key.match(/^next (\d+ [A-Z][a-z]{2} \d{4})$/))
      )
        return tr("Next") + " · " + dynamic(m[1]);
      if (
        app === "riskmateria" &&
        (m = key.match(/^To (.+) \(sample\) · monthly, SGT$/))
      )
        return m[1] + " (" + tr("Sample") + ") · " + tr("monthly, SGT");
      if (app === "riskmateria" && (m = key.match(/^(\d+) days$/)))
        return new Intl.NumberFormat(locale, {
          style: "unit",
          unit: "day",
          unitDisplay: "long",
        }).format(Number(m[1]));
      if (
        app === "riskmateria" &&
        (m = key.match(/^(.+) · awaiting sign-off$/))
      )
        return m[1] + " · " + tr("awaiting sign-off");
      if (app === "forkade" && (m = key.match(/^Gift added · \+(\d+) cores$/)))
        return tr("Gift added") + " · +" + num(m[1]) + " " + tr("cores");
      if (app === "forkade" && (m = key.match(/^(.+) · Level (\d+)$/)))
        return m[1] + " · " + tr("Level") + " " + num(m[2]);
      if (
        (app === "remindbot" || app === "nestunio") &&
        (m = key.match(/^Hi,? (.+)$/))
      )
        return tr("Hi,") + " " + m[1];
      if (app === "remindbot") {
        if ((m = key.match(/^Next: (.+) at (\d+:\d\d[ap]m)$/)))
          return tr("Next") + " · " + m[1] + " · " + dynamic(m[2]);
        if ((m = key.match(/^(\d+) of (\d+) done today$/)))
          return (
            tr("Today") + " · " + num(m[1]) + "/" + num(m[2]) + " " + tr("Done")
          );
        if ((m = key.match(/^(\d+) done in the last 7 days$/)))
          return tr("Done") + " · " + num(m[1]) + " (" + tr("Your week") + ")";
      }
      return key;
    }

    function localize(node) {
      const source = node.data;
      if (translated.get(node) === source || !source.trim()) return;
      const parent = node.parentElement;
      if (!parent || parent.closest(skip)) return;
      const original = source.trim(),
        key = original.replace(/\s+/g, " ");
      let value = dynamic(key);
      if (value === key) value = message(messages, key);
      if (value === key) {
        if (parent.matches("time[datetime]") && parent.dateTime) {
          const d = parent.dateTime;
          if (/^\d{4}-\d\d-\d\d$/.test(d))
            value = dateFormat.format(new Date(d + "T12:00:00"));
          else if (
            /^\d{4}-\d\d-\d\dT/.test(d) &&
            Number.isFinite(Date.parse(d))
          )
            value = new Intl.DateTimeFormat(locale, {
              dateStyle: "medium",
              timeStyle: "short",
            }).format(new Date(d));
          else if (/^([01]\d|2[0-3]):[0-5]\d$/.test(d))
            value = timeFormat.format(new Date("2000-01-01T" + d));
        } else if (
          parent.matches("[data-count],.count,.stat-value,.metric-value") &&
          /^(0|[1-9]\d{0,8})$/.test(key)
        )
          value = numberFormat.format(Number(key));
        else return;
      }
      if (value !== key) {
        translated.set(
          node,
          source.replace(original, () => value),
        );
        node.data = translated.get(node);
      }
    }
    const applied = new WeakMap();
    function attributes(n) {
      for (const key of ["title", "placeholder", "aria-label", "alt"]) {
        const s = n.getAttribute(key);
        if (!s || applied.get(n)?.[key] === s) continue;
        const v = message(messages, s);
        if (v !== s) {
          applied.set(n, { ...applied.get(n), [key]: v });
          n.setAttribute(key, v);
        }
      }
    }
    function visit(node) {
      if (!messages || !node.isConnected) return;
      if (node.nodeType === 3) return localize(node);
      if (node.nodeType !== 1 || node.closest(skip)) return;
      attributes(node);
      const walk = doc.createTreeWalker(
        node,
        NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
        {
          acceptNode(n) {
            return n.nodeType === 1 && n.matches(skip)
              ? NodeFilter.FILTER_REJECT
              : NodeFilter.FILTER_ACCEPT;
          },
        },
      );
      while (walk.nextNode()) {
        const n = walk.currentNode;
        if (n.nodeType === 3) localize(n);
        else attributes(n);
      }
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
    const selected = codes.includes(saved);
    function direction() {
      if (selected) applyLocale(root, current);
    }
    direction();
    if (selected) root.dataset.world = current;
    mount();
    const watch = new MutationObserver((changes) => {
      let added = false;
      for (const change of changes) {
        if (change.type === "attributes" && change.target === root) {
          if (
            selected &&
            (root.lang !== locale ||
              root.dir !== (current === "ar" ? "rtl" : "ltr"))
          )
            direction();
          continue;
        }
        if (
          change.target.parentElement?.closest(".wl") ||
          change.target.closest?.(".wl")
        )
          continue;
        if (change.type === "childList") {
          for (const n of change.addedNodes) {
            if (n.nodeType === 1) added = true;
            if (selected && current !== "en") visit(n);
          }
        } else if (selected && current !== "en" && changes.length < 1000)
          visit(change.target);
      }
      if (added) mount();
    });
    watch.observe(doc.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["aria-label", "placeholder", "title", "alt"],
    });
    watch.observe(root, { attributes: true, attributeFilter: ["lang", "dir"] });
    if (selected && current !== "en") {
      fetch("/world-" + current + ".json", { credentials: "omit" })
        .then((r) => (r.ok ? r.json() : {}))
        .then((data) => {
          messages = data;
          visit(doc.body);
        })
        .catch(() => {
          /* Source English remains readable offline. */
        });
    }
    offer();
  }
  if (["breekit", "marblepot", "nestunio", "riskmateria"].includes(app)) {
    const ready = () =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => setTimeout(start, 400)),
      );
    if (doc.readyState === "complete") ready();
    else window.addEventListener("load", ready, { once: true });
  } else start();
})();
