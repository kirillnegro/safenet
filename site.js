/* =====================================================================
   SafeNet — спільна логіка для всіх сторінок
   Тема, мова, меню, анімації, тести та THINK-перевірка
   ===================================================================== */

(function () {
  "use strict";

  const root = document.documentElement;

  /* ---------- Збереження налаштувань ---------- */

  const store = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (e) {
        /* приватний режим — просто не зберігаємо */
      }
    },
  };

  /* ---------- Тексти інтерфейсу ---------- */

  const UI = {
    uk: {
      themeToDark: "Увімкнути темну тему",
      themeToLight: "Увімкнути світлу тему",
      lang: "Switch to English",
      langShort: "EN",
      menuOpen: "Відкрити меню",
      menuClose: "Закрити меню",
      toTop: "Нагору",
      question: "Питання",
      of: "з",
      next: "Далі",
      finish: "Мій результат",
      retry: "Пройти ще раз",
      correct: "Правильно!",
      wrong: "Не зовсім.",
      score: "балів",
      best: "Твій найкращий результат",
      results: [
        "Варто повторити теми — почни з розділу «Безпечне спілкування».",
        "Непогано! Ще трохи практики — і будеш упевнено почуватися в мережі.",
        "Чудово! Ти добре розумієш правила цифрового світу.",
        "Бездоганно! Ти — справжній експерт цифрової грамотності.",
      ],
      thinkIdle: "Відміть усі пункти, які стосуються твого допису.",
      thinkSome: (n) => `Виконано ${n} з 5. Подумай ще раз, перш ніж публікувати.`,
      thinkOk: "Усі 5 пунктів — можна публікувати! 🎉",
      checkDone: (n, t) => `Виконано: ${n} з ${t}`,
      check0: "Почни з малого — познач перший пункт.",
      check1: "Непогано, але є що покращити.",
      check2: "Чудово! Ти добре захищений. 🛡️",
    },
    en: {
      themeToDark: "Switch to dark theme",
      themeToLight: "Switch to light theme",
      lang: "Перемкнути на українську",
      langShort: "UA",
      menuOpen: "Open menu",
      menuClose: "Close menu",
      toTop: "Back to top",
      question: "Question",
      of: "of",
      next: "Next",
      finish: "See my result",
      retry: "Try again",
      correct: "Correct!",
      wrong: "Not quite.",
      score: "points",
      best: "Your best score",
      results: [
        "Worth reviewing the topics — start with “Safe Communication”.",
        "Not bad! A little more practice and you’ll feel confident online.",
        "Great job! You understand the rules of the digital world well.",
        "Flawless! You’re a true digital literacy expert.",
      ],
      thinkIdle: "Tick every point that applies to your post.",
      thinkSome: (n) => `${n} of 5 done. Think again before posting.`,
      thinkOk: "All 5 points — good to post! 🎉",
      checkDone: (n, t) => `Done: ${n} of ${t}`,
      check0: "Start small — tick the first item.",
      check1: "Not bad, but there is room to improve.",
      check2: "Great! You are well protected. 🛡️",
    },
  };

  /* ---------- Питання тестів ---------- */
  /* Формат: [питання, [варіанти], індекс правильного, пояснення]
     Кожен текст — пара [українською, англійською]. */

  const QUIZZES = {
    main: [
      [
        ["Хтось у груповому чаті пише ВЕЛИКИМИ ЛІТЕРАМИ. Як це зазвичай сприймають?",
         "Someone in a group chat writes IN ALL CAPS. How is that usually perceived?"],
        [["Як крик або агресію", "As shouting or aggression"],
         ["Як особливу ввічливість", "As extra politeness"],
         ["Як офіційний стиль", "As a formal style"],
         ["Ніяк — це просто шрифт", "No way — it’s just a font"]],
        0,
        ["Капслок у мережі читається як підвищений тон. Для акценту краще виділити одне слово.",
         "Caps lock reads as a raised voice online. To stress something, emphasise a single word instead."],
      ],
      [
        ["Тебе образили в коментарях. Який найкращий перший крок?",
         "Someone insulted you in the comments. What’s the best first step?"],
        [["Одразу відповісти ще різкіше", "Immediately reply even harsher"],
         ["Зробити паузу і не відповідати на емоціях", "Pause and don’t reply while upset"],
         ["Викласти скриншот в історію з підписом", "Post a screenshot to your story with a caption"],
         ["Попросити друзів «розібратися»", "Ask friends to “deal with it”"]],
        1,
        ["Пауза допомагає не загострити конфлікт. Повернися до розмови, коли емоції вщухнуть.",
         "A pause keeps the conflict from escalating. Come back to it once you’ve calmed down."],
      ],
      [
        ["Незнайомець пише, що ти виграв приз, і просить продиктувати код із SMS. Що робити?",
         "A stranger says you’ve won a prize and asks for the code from an SMS. What do you do?"],
        [["Надіслати — це ж приз", "Send it — it’s a prize"],
         ["Спершу запитати, навіщо їм код", "First ask why they need the code"],
         ["Нікому не повідомляти код, заблокувати й поскаржитися", "Never share the code, block and report"],
         ["Надіслати лише половину коду", "Send only half of the code"]],
        2,
        ["Коди з SMS — це ключ до твого акаунта чи картки. Їх не просять ні банки, ні адміністрації соцмереж.",
         "SMS codes are the key to your account or card. Banks and social networks never ask for them."],
      ],
      [
        ["Який пароль найнадійніший?", "Which password is the strongest?"],
        [["qwerty123", "qwerty123"],
         ["Твоя дата народження", "Your date of birth"],
         ["Ім’я улюбленця + 1", "Your pet’s name + 1"],
         ["Довга фраза з випадкових слів: «кіт-ракета-лимон-91»", "A long phrase of random words: “cat-rocket-lemon-91”"]],
        3,
        ["Довжина важить найбільше. Фразу з кількох випадкових слів легко запам’ятати й важко зламати.",
         "Length matters most. A phrase of several random words is easy to remember and hard to crack."],
      ],
      [
        ["Ти видалив допис через годину після публікації. Чи міг він залишитися в мережі?",
         "You deleted a post an hour after publishing. Could it still be out there?"],
        [["Ні, видалене зникає назавжди", "No, deleted means gone forever"],
         ["Так — хтось міг зробити скриншот або зберегти його", "Yes — someone could have screenshotted or saved it"],
         ["Лише якщо його хтось лайкнув", "Only if someone liked it"],
         ["Лише в моїй галереї", "Only in my own gallery"]],
        1,
        ["Інтернет пам’ятає довго: скриншоти, репости й архіви живуть окремо від оригіналу.",
         "The internet has a long memory: screenshots, reposts and archives live on without the original."],
      ],
      [
        ["Друг надіслав тобі смішне фото іншої людини. Що варто зробити перед тим, як переслати?",
         "A friend sent you a funny photo of someone else. What should you do before forwarding it?"],
        [["Запитати дозволу в людини на фото", "Ask the person in the photo for permission"],
         ["Переслати, якщо справді смішно", "Forward it if it’s really funny"],
         ["Обрізати ім’я та переслати", "Crop out the name and forward it"],
         ["Переслати лише в закритий чат", "Forward it only to a private chat"]],
        0,
        ["Чуже фото — чужі особисті дані. Навіть «закритий» чат може стати публічним за хвилину.",
         "Someone’s photo is their personal data. Even a “private” chat can go public in a minute."],
      ],
      [
        ["Однокласника регулярно цькують у груповому чаті. Як вчинити?",
         "A classmate is regularly bullied in a group chat. What should you do?"],
        [["Мовчати, це не моя справа", "Stay silent, it’s not my business"],
         ["Тихо вийти з чату", "Quietly leave the chat"],
         ["Підтримати, зберегти докази, повідомити дорослим чи модераторам", "Support them, save evidence, tell adults or moderators"],
         ["Пожартувати, щоб розрядити обстановку", "Make a joke to lighten the mood"]],
        2,
        ["Мовчання свідків підживлює цькування. Підтримка й звернення по допомогу справді працюють.",
         "Bystander silence fuels bullying. Support and asking for help really work."],
      ],
      [
        ["Ти бачиш шокуючу «новину» без джерела. Що зробиш?",
         "You see a shocking “news” post with no source. What do you do?"],
        [["Одразу поширю — люди мають знати", "Share it right away — people must know"],
         ["Поширю з приміткою «можливо, фейк»", "Share it with a note “might be fake”"],
         ["Повірю, якщо в неї багато лайків", "Believe it if it has many likes"],
         ["Перевірю в кількох надійних джерелах", "Check it in several reliable sources"]],
        3,
        ["Фейки живуть за рахунок швидких репостів. Кілька хвилин перевірки зупиняють дезінформацію.",
         "Fakes thrive on quick reposts. A few minutes of fact-checking stops misinformation."],
      ],
    ],

    etiquette: [
      [
        ["Як правильно почати повідомлення людині, яку ти не знаєш?",
         "How should you start a message to someone you don’t know?"],
        [["«Йо»", "“Yo”"],
         ["Одразу з питання, без привітання", "Jump straight to the question"],
         ["Привітатися, представитися й коротко пояснити суть", "Greet, introduce yourself and briefly explain why"],
         ["Надіслати «?» і чекати", "Send “?” and wait"]],
        2,
        ["Коротке привітання й контекст економлять час обом і показують повагу.",
         "A short greeting and context save time for both of you and show respect."],
      ],
      [
        ["Хтось у чаті помилився в слові. Як відреагувати?",
         "Someone made a typo in the chat. How do you react?"],
        [["Публічно висміяти", "Mock them publicly"],
         ["Не звертати уваги або тактично підказати в особистих", "Ignore it or tactfully point it out privately"],
         ["Зробити скриншот для іншого чату", "Screenshot it for another chat"],
         ["Виправляти кожне їхнє повідомлення", "Correct every message they send"]],
        1,
        ["Помиляються всі. Тактовність важливіша за правопис.", "Everyone makes mistakes. Tact matters more than spelling."],
      ],
      [
        ["Тобі терміново треба запитати вчителя про домашнє завдання, а зараз 23:00.",
         "You urgently need to ask your teacher about homework, and it’s 11 pm."],
        [["Написати вранці або запланувати відправлення", "Write in the morning or schedule the message"],
         ["Подзвонити — це ж терміново", "Call — it’s urgent"],
         ["Надіслати п’ять повідомлень поспіль", "Send five messages in a row"],
         ["Записати голосове на 4 хвилини", "Record a 4-minute voice message"]],
        0,
        ["Поважай чужий час і особистий простір: пізні повідомлення доречні лише в екстрених випадках.",
         "Respect other people’s time and space: late messages are only for real emergencies."],
      ],
    ],

    conflicts: [
      [
        ["Тобі відповіли коротким «ну ок», і тебе це зачепило. Що зробиш?",
         "Someone replied with a short “ok” and it bothered you. What do you do?"],
        [["Образитися й ігнорувати", "Get offended and ignore them"],
         ["Уточнити, що людина мала на увазі", "Ask what they meant"],
         ["Відповісти «сам такий»", "Reply “so are you”"],
         ["Заблокувати", "Block them"]],
        1,
        ["У тексті немає інтонації. Уточнення знімає більшість непорозумінь.",
         "Text has no tone of voice. Asking clears up most misunderstandings."],
      ],
      [
        ["Хтось навмисно провокує тебе під твоїм дописом. Як вчинити?",
         "Someone is deliberately provoking you under your post. What should you do?"],
        [["Вступити в довгу суперечку", "Get into a long argument"],
         ["Відповісти образами", "Reply with insults"],
         ["Не «годувати троля»: не відповідати, приховати, поскаржитися", "Don’t “feed the troll”: don’t reply, hide, report"],
         ["Видалити свій акаунт", "Delete your account"]],
        2,
        ["Троль чекає на емоції. Без реакції провокація швидко втрачає сенс.",
         "Trolls want emotions. Without a reaction, provocation quickly loses its point."],
      ],
      [
        ["Тобі погрожують в особистих повідомленнях. Що робити?",
         "Someone is threatening you in direct messages. What do you do?"],
        [["Видалити переписку й забути", "Delete the chat and forget it"],
         ["Погрожувати у відповідь", "Threaten them back"],
         ["Терпіти, щоб не робити гірше", "Put up with it so it doesn’t get worse"],
         ["Зберегти докази, заблокувати, розповісти дорослому", "Save evidence, block, tell a trusted adult"]],
        3,
        ["Погрози — це не «просто слова». Докази знадобляться модераторам і поліції.",
         "Threats aren’t “just words”. Evidence will help moderators and the police."],
      ],
    ],

    safety: [
      [
        ["Що таке двофакторна автентифікація (2FA)?", "What is two-factor authentication (2FA)?"],
        [["Другий пароль, записаний на папірці", "A second password written on paper"],
         ["Додаткове підтвердження входу — код із застосунку чи SMS", "An extra login check — a code from an app or SMS"],
         ["Два акаунти в одній соцмережі", "Two accounts on the same network"],
         ["Різновид антивірусу", "A type of antivirus"]],
        1,
        ["Навіть якщо пароль украдуть, без другого фактора зайти в акаунт не вийде.",
         "Even if your password is stolen, nobody can log in without the second factor."],
      ],
      [
        ["Приходить лист: «Ти виграв iPhone! Увійди, щоб отримати». Це…",
         "An email says: “You won an iPhone! Log in to claim it.” This is…"],
        [["Фішинг — не переходити за посиланням", "Phishing — don’t click the link"],
         ["Щасливий випадок", "A lucky break"],
         ["Безпечно, якщо є логотип бренду", "Safe if it has the brand logo"],
         ["Безпечно з телефона", "Safe on a phone"]],
        0,
        ["Неочікуваний виграш + термінова дія + вхід у акаунт = класичний фішинг.",
         "Unexpected prize + urgent action + login request = classic phishing."],
      ],
      [
        ["Що з цього найбезпечніше публікувати?", "Which of these is safest to post?"],
        [["Фото квитка з QR-кодом", "A photo of a ticket with a QR code"],
         ["Геолокацію дому в реальному часі", "Your home location in real time"],
         ["Номер телефону в описі профілю", "Your phone number in your bio"],
         ["Фото краєвиду з подорожі вже після повернення", "A landscape photo from a trip after you’re back"]],
        3,
        ["QR-коди, адреса й телефон — особисті дані. Публікуй місця вже після того, як їх покинув.",
         "QR codes, addresses and phone numbers are personal data. Post locations after you’ve left."],
      ],
    ],

    reputation: [
      [
        ["Чи можуть вступна комісія або майбутній роботодавець переглянути твої соцмережі?",
         "Can an admissions office or a future employer look at your social media?"],
        [["Ні, це заборонено", "No, that’s not allowed"],
         ["Так, публічні профілі часто переглядають", "Yes, public profiles are often checked"],
         ["Лише LinkedIn", "Only LinkedIn"],
         ["Лише з дозволу батьків", "Only with parental permission"]],
        1,
        ["Усе публічне може побачити будь-хто. Думай про свій профіль як про резюме.",
         "Anything public can be seen by anyone. Think of your profile as a CV."],
      ],
      [
        ["Тебе відмітили на незручному фото. Що робити?", "You’ve been tagged in an embarrassing photo. What do you do?"],
        [["Попросити видалити або зняти відмітку", "Ask them to delete it or remove the tag"],
         ["Нічого, воно саме зникне", "Nothing, it will disappear by itself"],
         ["Викласти незручне фото автора", "Post an embarrassing photo of them"],
         ["Видалити всі свої акаунти", "Delete all your accounts"]],
        0,
        ["Ввічливе прохання зазвичай спрацьовує. У налаштуваннях можна ввімкнути перевірку відміток.",
         "A polite request usually works. You can also turn on tag review in your settings."],
      ],
      [
        ["Що найкраще формує позитивну цифрову репутацію?", "What best builds a positive digital reputation?"],
        [["Купувати підписників", "Buying followers"],
         ["Перемагати в усіх суперечках", "Winning every argument"],
         ["Ділитися проєктами, досягненнями й допомагати іншим", "Sharing projects, achievements and helping others"],
         ["Публікувати якомога більше щодня", "Posting as much as possible every day"]],
        2,
        ["Репутація — це сума твоїх дій. Корисний і доброзичливий контент працює роками.",
         "Reputation is the sum of your actions. Helpful, kind content pays off for years."],
      ],
    ],
  };

  /* ---------- Мова ---------- */

  let lang = root.lang === "en" ? "en" : "uk";

  function ui(key) {
    return UI[lang][key];
  }

  function applyLanguage() {
    root.lang = lang;

    const title = root.dataset["title" + (lang === "en" ? "En" : "Uk")];
    if (title) document.title = title;

    const langBtn = document.getElementById("lang-toggle");
    if (langBtn) {
      langBtn.setAttribute("aria-label", ui("lang"));
      langBtn.title = ui("lang");
      const label = langBtn.querySelector(".lang-label");
      if (label) label.textContent = ui("langShort");
    }

    document.querySelectorAll("[data-alt-uk]").forEach((img) => {
      img.alt = lang === "en" ? img.dataset.altEn : img.dataset.altUk;
    });

    const toTop = document.querySelector(".to-top");
    if (toTop) toTop.setAttribute("aria-label", ui("toTop"));

    updateMenuLabel();
    applyThemeLabel();
    quizzes.forEach((q) => q.render());
    thinks.forEach((t) => t());
  }

  /* ---------- Тема ---------- */

  function isDark() {
    return root.dataset.theme === "dark";
  }

  function applyThemeLabel() {
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;
    const label = isDark() ? ui("themeToLight") : ui("themeToDark");
    btn.setAttribute("aria-label", label);
    btn.title = label;
    btn.setAttribute("aria-pressed", String(isDark()));
  }

  function setTheme(theme) {
    root.dataset.theme = theme;
    store.set("theme", theme);
    applyThemeLabel();
  }

  /* ---------- Меню на мобільних ---------- */

  const menuBtn = document.getElementById("menu-toggle");
  const nav = document.getElementById("site-nav");

  function updateMenuLabel() {
    if (!menuBtn) return;
    const open = menuBtn.getAttribute("aria-expanded") === "true";
    menuBtn.setAttribute("aria-label", open ? ui("menuClose") : ui("menuOpen"));
  }

  function setMenu(open) {
    if (!menuBtn || !nav) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    updateMenuLabel();
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setMenu(false);
        menuBtn.focus();
      }
    });
    document.addEventListener("click", (e) => {
      if (nav.classList.contains("is-open") && !e.target.closest(".header")) {
        setMenu(false);
      }
    });
  }

  /* ---------- Прокрутка: шапка, прогрес, «вгору» ---------- */

  const header = document.querySelector(".header");
  const progress = document.querySelector(".scroll-progress");
  const toTop = document.querySelector(".to-top");
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    if (toTop) toTop.classList.toggle("is-visible", y > 600);
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );

  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      const target = document.getElementById("main");
      if (target) target.focus({ preventScroll: true });
    });
  }

  /* ---------- Поява блоків під час прокрутки ---------- */

  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Тест ---------- */

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function createQuiz(container) {
    const id = container.dataset.quiz;
    const data = QUIZZES[id];
    if (!data) return null;

    const L = () => (lang === "en" ? 1 : 0);
    const bestKey = "quiz-best-" + id;
    let state;

    function reset() {
      state = {
        index: 0,
        score: 0,
        answered: null,
        done: false,
        order: data.map((q) => shuffle(q[1].map((_, i) => i))),
      };
    }

    function answer(optIndex) {
      if (state.answered !== null) return;
      state.answered = optIndex;
      if (optIndex === data[state.index][2]) state.score++;
      render(true);
    }

    function next() {
      if (state.index < data.length - 1) {
        state.index++;
        state.answered = null;
        render(false, true);
      } else {
        state.done = true;
        const best = Number(store.get(bestKey) || 0);
        if (state.score > best) store.set(bestKey, String(state.score));
        render(false, true);
      }
    }

    function renderResult(focus) {
      const total = data.length;
      const ratio = state.score / total;
      const tier = ratio === 1 ? 3 : ratio >= 0.7 ? 2 : ratio >= 0.4 ? 1 : 0;
      const box = el("div", "quiz-result");
      const score = el("div", "quiz-score highlight", `${state.score}/${total}`);
      const msg = el("p", null, ui("results")[tier]);
      const best = Number(store.get(bestKey) || 0);
      const bestLine = el("p", "quiz-best", `${ui("best")}: ${best}/${total}`);
      const actions = el("div", "quiz-actions");
      const retry = el("button", "btn btn-primary", ui("retry"));
      retry.type = "button";
      retry.addEventListener("click", () => {
        reset();
        render(false, true);
      });
      actions.append(retry);
      box.append(score, msg, bestLine, actions);
      container.replaceChildren(box);
      if (focus) {
        score.tabIndex = -1;
        score.focus({ preventScroll: true });
      }
    }

    function render(focusFeedback, focusQuestion) {
      if (state.done) return renderResult(focusQuestion);

      const [q, options, correct, explain] = data[state.index];
      const total = data.length;
      const answered = state.answered !== null;

      const top = el("div", "quiz-top");
      top.append(
        el("span", null, `${ui("question")} ${state.index + 1} ${ui("of")} ${total}`),
        el("span", null, `${state.score} ${ui("score")}`)
      );

      const bar = el("div", "quiz-bar");
      bar.setAttribute("aria-hidden", "true");
      const fill = el("span");
      fill.style.width = `${((state.index + (answered ? 1 : 0)) / total) * 100}%`;
      bar.append(fill);

      const title = el("h3", "quiz-question", q[L()]);
      title.tabIndex = -1;

      const list = el("ul", "quiz-options");
      state.order[state.index].forEach((optIndex, pos) => {
        const li = el("li");
        const btn = el("button", "quiz-option");
        btn.type = "button";
        btn.append(el("span", "quiz-letter", "ABCD"[pos]), el("span", null, options[optIndex][L()]));
        if (answered) {
          btn.disabled = true;
          if (optIndex === correct) btn.classList.add("is-correct");
          else if (optIndex === state.answered) btn.classList.add("is-wrong");
          else btn.classList.add("is-dim");
        } else {
          btn.addEventListener("click", () => answer(optIndex));
        }
        li.append(btn);
        list.append(li);
      });

      const nodes = [top, bar, title, list];
      let feedback;
      if (answered) {
        const ok = state.answered === correct;
        feedback = el("div", "quiz-feedback " + (ok ? "ok" : "bad"));
        feedback.setAttribute("role", "status");
        feedback.append(el("strong", null, ok ? ui("correct") : ui("wrong")), el("span", null, explain[L()]));
        const actions = el("div", "quiz-actions");
        const nextBtn = el("button", "btn btn-primary", state.index < total - 1 ? ui("next") : ui("finish"));
        nextBtn.type = "button";
        nextBtn.addEventListener("click", next);
        actions.append(nextBtn);
        nodes.push(feedback, actions);
        container.replaceChildren(...nodes);
        if (focusFeedback) nextBtn.focus({ preventScroll: true });
      } else {
        container.replaceChildren(...nodes);
        if (focusQuestion) title.focus({ preventScroll: true });
      }
    }

    reset();
    return { render: () => render(false, false) };
  }

  const quizzes = [];
  document.querySelectorAll("[data-quiz]").forEach((node) => {
    const quiz = createQuiz(node);
    if (quiz) quizzes.push(quiz);
  });

  /* ---------- THINK-перевірка допису ---------- */

  const thinks = [];
  document.querySelectorAll("[data-think]").forEach((form) => {
    const boxes = form.querySelectorAll('input[type="checkbox"]');
    const verdict = form.querySelector(".think-verdict");
    const update = () => {
      const n = Array.from(boxes).filter((b) => b.checked).length;
      verdict.classList.toggle("ok", n === boxes.length);
      verdict.textContent = n === 0 ? ui("thinkIdle") : n === boxes.length ? ui("thinkOk") : ui("thinkSome")(n);
    };
    form.addEventListener("change", update);
    thinks.push(update);
  });

  /* ---------- Чек-лист безпеки (зберігається) ---------- */

  document.querySelectorAll("[data-checklist]").forEach((form) => {
    const boxes = Array.from(form.querySelectorAll('input[type="checkbox"]'));
    const bar = form.querySelector(".check-progress div");
    const verdict = form.querySelector(".think-verdict");
    try {
      const saved = JSON.parse(store.get("checklist") || "[]");
      boxes.forEach((b, i) => { b.checked = !!saved[i]; });
    } catch (e) { /* пошкоджені дані — ігноруємо */ }
    const update = () => {
      const n = boxes.filter((b) => b.checked).length;
      const t = boxes.length;
      if (bar) bar.style.width = (n / t) * 100 + "%";
      const level = n === t ? "check2" : n >= t / 2 ? "check1" : "check0";
      verdict.classList.toggle("ok", n === t);
      verdict.textContent = ui("checkDone")(n, t) + " — " + ui(level);
    };
    form.addEventListener("change", () => {
      update();
      store.set("checklist", JSON.stringify(boxes.map((b) => b.checked)));
    });
    thinks.push(update);
  });

  /* ---------- Кнопки теми й мови ---------- */

  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => setTheme(isDark() ? "light" : "dark"));
  }

  const langBtn = document.getElementById("lang-toggle");
  if (langBtn) {
    langBtn.addEventListener("click", () => {
      lang = lang === "uk" ? "en" : "uk";
      store.set("lang", lang);
      applyLanguage();
    });
  }

  /* Якщо користувач не обирав тему вручну — стежимо за системною */
  const mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  if (mq && mq.addEventListener) {
    mq.addEventListener("change", (e) => {
      if (!store.get("theme")) {
        root.dataset.theme = e.matches ? "dark" : "light";
        applyThemeLabel();
      }
    });
  }

  /* Рік у підвалі */
  document.querySelectorAll("[data-year]").forEach((n) => {
    n.textContent = String(new Date().getFullYear());
  });

  applyLanguage();
  onScroll();
})();
