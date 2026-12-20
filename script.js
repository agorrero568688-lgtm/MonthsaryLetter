/* ==========================================================================
   OUR LITTLE SCRAPBOOK — script.js
   --------------------------------------------------------------------------
   Everything interactive lives here, with comments so it is easy to edit.
   The whole scrapbook text lives in index.html; the few settings below
   (names, date, month count, song, date plan) are filled in everywhere automatically.
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. SETTINGS — ✏️ EDIT THESE LINES FIRST
   -------------------------------------------------------------------------- */
const SETTINGS = {
  // Her name (appears on the envelope, letter, closing note, date ticket, and postcard address)
  girlfriendName: "My Love",

  // Your name (appears at the bottom of the letter and the closing note)
  yourName: "Andre",

  // The day your story began, in local time: "YYYY-MM-DDTHH:MM:SS"
  // Example: April 21, 2022 at midnight → "2022-04-21T00:00:00"
  startDate: "2022-04-21T00:00:00",

  // Which monthsary this is.
  // "auto" counts the months since startDate automatically (it updates every month!).
  // Or type a fixed number instead, e.g. 56. The postmark date is startDate + this many months.
  monthsaryCount: "auto",

  // Background song. Replace the file at assets/music/with-a-smile.mp3 or change this path.
  songSrc: "assets/music/with-a-smile.mp3",

  // What you have planned for your date (appears on the "A date?" ticket)
  datePlan: "Dinner & coffee on December 21st"
};

/* --------------------------------------------------------------------------
   2. TINY HELPERS
   -------------------------------------------------------------------------- */
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

// Turn "2024-02-20T00:00:00" (or "2024-02-20") into a local Date.
function parseStartDate(value) {
  const text = String(value).trim();
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/);

  if (match) {
    return new Date(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3]),
      Number(match[4] || 0),
      Number(match[5] || 0),
      Number(match[6] || 0)
    );
  }

  // Fallback for other date formats the browser understands (e.g. "February 20, 2024").
  return new Date(text);
}

// Safely add months while keeping the same day where possible (Jan 31 + 1 month → Feb 28/29).
function addMonthsClamped(date, monthsToAdd) {
  const result = new Date(date.getTime());
  const day = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + monthsToAdd);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(day, lastDay));
  return result;
}

// Whole months completed between two dates (Apr 21 → Dec 20 is 7 months; it becomes 8 on Dec 21).
function completedMonthsBetween(from, to) {
  let totalMonths = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
  if (addMonthsClamped(from, totalMonths) > to) totalMonths -= 1;
  return Math.max(0, totalMonths);
}

// Whole calendar days between two dates (ignores daylight-saving hour shifts).
function calendarDayDifference(from, to) {
  const startUTC = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const endUTC = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.floor((endUTC - startUTC) / 86400000);
}

function padTwo(number) {
  return String(number).padStart(2, "0");
}

function formatLongDate(date) {
  return `${MONTH_NAMES[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function toOrdinal(number) {
  const lastTwo = number % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${number}th`;
  switch (number % 10) {
    case 1: return `${number}st`;
    case 2: return `${number}nd`;
    case 3: return `${number}rd`;
    default: return `${number}th`;
  }
}

// Spells numbers from 0 to 99 (enough for any realistic monthsary count).
function numberToWords(number) {
  const ones = [
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
    "seventeen", "eighteen", "nineteen"
  ];
  const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

  if (number < 20) return ones[number];
  if (number < 100) {
    const remainder = number % 10;
    return tens[Math.floor(number / 10)] + (remainder ? `-${ones[remainder]}` : "");
  }
  return String(number);
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function pluralize(count, singular, plural = `${singular}s`) {
  return count === 1 ? singular : plural;
}

// A small temporary message at the bottom of the screen.
let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 4500);
}

/* --------------------------------------------------------------------------
   3. FILL IN NAMES, DATES & NUMBERS
   Any element with data-fill="..." gets its text updated from SETTINGS.
   -------------------------------------------------------------------------- */
function fillInDetails() {
  const start = parseStartDate(SETTINGS.startDate);
  const validStart = !Number.isNaN(start.getTime());
  const safeStart = validStart ? start : new Date(2022, 3, 21, 0, 0, 0);

  if (!validStart) {
    console.warn("SETTINGS.startDate is not a valid date. Using April 21, 2022 for now.");
  }

  // monthsaryCount can be "auto" (count the whole months since startDate) or a number like 56.
  const autoMonthCount = String(SETTINGS.monthsaryCount).trim().toLowerCase() === "auto";
  const monthCount = autoMonthCount
    ? completedMonthsBetween(safeStart, new Date())
    : Math.max(0, Math.floor(Number(SETTINGS.monthsaryCount) || 0));
  const monthsaryDate = addMonthsClamped(safeStart, monthCount);
  const monthWord = numberToWords(monthCount);

  const values = {
    girlfriendName: SETTINGS.girlfriendName,
    yourName: SETTINGS.yourName,
    monthsaryCount: String(monthCount),
    monthsaryOrdinal: toOrdinal(monthCount),
    monthsaryWord: capitalize(monthWord),
    monthsaryWordLower: monthWord,
    startDateLong: formatLongDate(safeStart),
    startYear: String(safeStart.getFullYear()),
    postmarkDay: padTwo(monthsaryDate.getDate()),
    postmarkMonth: MONTH_NAMES[monthsaryDate.getMonth()].slice(0, 3).toUpperCase(),
    postmarkYear: String(monthsaryDate.getFullYear()),
    datePlan: SETTINGS.datePlan
  };

  document.querySelectorAll("[data-fill]").forEach((element) => {
    const key = element.dataset.fill;
    if (Object.prototype.hasOwnProperty.call(values, key)) {
      element.textContent = values[key];
    }
  });

  // Keep the browser tab title and the screen-reader descriptions in sync too.
  document.title = `Our Little Scrapbook — Happy ${toOrdinal(monthCount)} Monthsary`;

  const stamp = document.getElementById("stampSvg");
  if (stamp) {
    stamp.setAttribute("aria-label", `Postage stamp: ${toOrdinal(monthCount)} months of love`);
  }

  const postmark = document.getElementById("postmarkSvg");
  if (postmark) {
    postmark.setAttribute(
      "aria-label",
      `Postmark: ${toOrdinal(monthCount)} months, ${monthsaryDate.getDate()} ${MONTH_NAMES[monthsaryDate.getMonth()]} ${monthsaryDate.getFullYear()}`
    );
  }
}

/* --------------------------------------------------------------------------
   4. OPENING ENVELOPE
   Keeps the scrapbook hidden until "Open Card" is clicked, then fades the
   cover away with a little envelope-opening animation.
   -------------------------------------------------------------------------- */
function setupIntro() {
  const intro = document.getElementById("intro");
  const openButton = document.getElementById("openCardBtn");
  const envelope = document.getElementById("envelope");
  const scrapbook = document.getElementById("scrapbook");
  const heroTitle = document.getElementById("heroTitle");

  if (!intro || !openButton || !scrapbook) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const openingTime = () => (reduceMotion.matches ? 20 : 900);
  const fadeTime = () => (reduceMotion.matches ? 0 : 520);
  let isOpening = false;

  // Make the page behind the cover unreachable until the card is opened.
  scrapbook.inert = true;
  scrapbook.setAttribute("aria-hidden", "true");
  document.body.classList.add("intro-open");
  openButton.focus({ preventScroll: true });

  // The "Open Card" button is the only focusable item on the cover.
  intro.addEventListener("keydown", (event) => {
    if (event.key === "Tab") {
      event.preventDefault();
      openButton.focus();
    }
  });

  openButton.addEventListener("click", () => {
    if (isOpening) return;
    isOpening = true;
    openButton.disabled = true;

    envelope?.classList.add("is-opening");
    intro.classList.add("is-opening");

    // Fade the cover out and reveal the scrapbook underneath.
    window.setTimeout(() => {
      intro.classList.add("is-hidden");
      scrapbook.inert = false;
      scrapbook.removeAttribute("aria-hidden");
      document.body.classList.remove("intro-open");
      window.scrollTo(0, 0);
      heroTitle?.focus({ preventScroll: true });
    }, openingTime());

    // Remove the cover from the page once its fade-out has finished.
    window.setTimeout(() => {
      intro.hidden = true;
    }, openingTime() + fadeTime());
  });
}

/* --------------------------------------------------------------------------
   5. LIVE "TOGETHER FOR" COUNTER
   Shows calendar years, months, days, and hours since SETTINGS.startDate.
   -------------------------------------------------------------------------- */
function setupCounter() {
  const start = parseStartDate(SETTINGS.startDate);
  if (Number.isNaN(start.getTime())) return;

  const display = {
    years: document.getElementById("countYears"),
    months: document.getElementById("countMonths"),
    days: document.getElementById("countDays"),
    hours: document.getElementById("countHours")
  };
  const labels = {
    years: document.getElementById("labelYears"),
    months: document.getElementById("labelMonths"),
    days: document.getElementById("labelDays"),
    hours: document.getElementById("labelHours")
  };
  const foot = document.getElementById("counterFoot");
  const summary = document.getElementById("counterSummary");
  const counter = document.getElementById("togetherCounter");

  if (!display.years || !foot) return;

  function updateCounter() {
    const now = new Date();

    // Gentle message if the start date is still in the future.
    if (now < start) {
      Object.keys(display).forEach((key) => {
        display[key].textContent = "00";
        labels[key].textContent = key;
      });
      foot.textContent = "Our story is just about to begin — and I can’t wait.";
      if (summary) summary.textContent = "Our story starts soon.";
      if (counter) counter.setAttribute("aria-label", "Our story starts soon");
      return;
    }

    // 1) Count whole calendar months between start and now.
    const totalMonths = completedMonthsBetween(start, now);
    const monthAnchor = addMonthsClamped(start, totalMonths);

    // 2) The leftover days and hours after that last whole month.
    let days = calendarDayDifference(monthAnchor, now);
    let hours = now.getHours() - monthAnchor.getHours();
    let minutes = now.getMinutes() - monthAnchor.getMinutes();
    if (minutes < 0) {
      minutes += 60;
      hours -= 1;
    }
    if (hours < 0) {
      hours += 24;
      days -= 1;
    }
    if (days < 0) days = 0;

    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    const totalDays = Math.max(0, calendarDayDifference(start, now));

    display.years.textContent = padTwo(years);
    display.months.textContent = padTwo(months);
    display.days.textContent = padTwo(days);
    display.hours.textContent = padTwo(hours);

    labels.years.textContent = pluralize(years, "year");
    labels.months.textContent = pluralize(months, "month");
    labels.days.textContent = pluralize(days, "day");
    labels.hours.textContent = pluralize(hours, "hour");

    foot.textContent = `That’s ${totalDays.toLocaleString("en-US")} ${pluralize(totalDays, "day")} of us — and counting.`;
    if (summary) {
      summary.textContent =
        `We have been together for ${years} ${pluralize(years, "year")}, ` +
        `${months} ${pluralize(months, "month")}, ${days} ${pluralize(days, "day")}, ` +
        `and ${hours} ${pluralize(hours, "hour")}.`;
    }
  }

  updateCounter();
  window.setInterval(updateCounter, 1000);
}

/* --------------------------------------------------------------------------
   6. FLIP POSTCARD
   Clicking / tapping / pressing Enter on the postcard flips it smoothly.
   -------------------------------------------------------------------------- */
function setupPostcard() {
  const postcard = document.getElementById("postcard");
  const toggle = document.getElementById("postcardToggle");
  const front = document.getElementById("postcardFront");
  const back = document.getElementById("postcardBack");

  if (!postcard || !toggle || !front || !back) return;

  let isFlipped = false;

  function setFlipped(nextState) {
    isFlipped = nextState;
    postcard.classList.toggle("is-flipped", isFlipped);
    toggle.setAttribute("aria-pressed", String(isFlipped));
    toggle.setAttribute(
      "aria-label",
      isFlipped ? "Flip the postcard back to the front" : "Flip the postcard to read the letter"
    );
    // Hide the side that is facing away so screen readers only read the visible side.
    front.setAttribute("aria-hidden", String(isFlipped));
    back.setAttribute("aria-hidden", String(!isFlipped));
  }

  setFlipped(false);
  toggle.addEventListener("click", () => setFlipped(!isFlipped));
}

/* --------------------------------------------------------------------------
   7. SCRAPBOOK GALLERY + MEMORY LIGHTBOX
   Each polaroid has a hidden .polaroid__details block with a longer note.
   -------------------------------------------------------------------------- */
function setupGallery() {
  const dialog = document.getElementById("memoryDialog");
  const memoryImage = document.getElementById("memoryImage");
  const memoryDate = document.getElementById("memoryDate");
  const memoryTitle = document.getElementById("memoryTitle");
  const memoryNote = document.getElementById("memoryNote");
  const closeButton = document.getElementById("memoryClose");
  const backButton = document.getElementById("memoryBack");
  const polaroids = document.querySelectorAll(".polaroid");

  if (!dialog || !memoryImage || !memoryTitle || !memoryNote) return;

  let lastOpenedCard = null;

  polaroids.forEach((card) => {
    card.addEventListener("click", () => {
      const wrapper = card.closest(".polaroid-wrap");
      const image = card.querySelector("img");
      const caption = card.querySelector(".polaroid__caption");
      const date = wrapper?.querySelector(".polaroid__details-date");
      const note = wrapper?.querySelector(".polaroid__details-note");

      if (image) {
        memoryImage.src = image.getAttribute("src") || "";
        memoryImage.alt = image.getAttribute("alt") || "";
      }
      if (memoryDate) memoryDate.textContent = date?.textContent.trim() || "";
      memoryTitle.textContent = caption?.textContent.trim() || "A favorite memory";
      memoryNote.textContent = note?.textContent.trim() || "";

      lastOpenedCard = card;
      document.body.classList.add("modal-open");

      // showModal() gives us a backdrop, Escape-to-close, and focus trapping for free.
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", ""); // very old browser fallback
      }
    });
  });

  function closeMemory() {
    if (typeof dialog.close === "function" && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
      document.body.classList.remove("modal-open");
    }
  }

  closeButton?.addEventListener("click", closeMemory);
  backButton?.addEventListener("click", closeMemory);

  // Clicking the dark area outside the card closes the lightbox.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeMemory();
  });

  // Fires for the close button, Escape key, and backdrop clicks.
  dialog.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
    lastOpenedCard?.focus({ preventScroll: true });
  });

  dialog.addEventListener("cancel", () => {
    document.body.classList.remove("modal-open");
  });
}

/* --------------------------------------------------------------------------
   8. "REASONS I LOVE YOU" STICKY NOTES
   Each note flips between a cover and a short reason.
   -------------------------------------------------------------------------- */
function setupReasons() {
  document.querySelectorAll(".reason").forEach((note, index) => {
    const front = note.querySelector(".reason__face--front");
    const back = note.querySelector(".reason__face--back");
    const revealLabel = `Reveal reason number ${index + 1}`;
    const foldLabel = `Fold reason number ${index + 1}`;
    let isFlipped = false;

    if (!front || !back) return;

    // Initial state: cover visible, reason hidden.
    front.setAttribute("aria-hidden", "false");
    back.setAttribute("aria-hidden", "true");

    note.addEventListener("click", () => {
      isFlipped = !isFlipped;
      note.classList.toggle("is-flipped", isFlipped);
      note.setAttribute("aria-pressed", String(isFlipped));
      note.setAttribute("aria-label", isFlipped ? foldLabel : revealLabel);
      front.setAttribute("aria-hidden", String(isFlipped));
      back.setAttribute("aria-hidden", String(!isFlipped));
    });
  });
}

/* --------------------------------------------------------------------------
   9. MUSIC TOGGLE
   The song never autoplays. Clicking the corner button plays / pauses it.
   -------------------------------------------------------------------------- */
function setupMusic() {
  const button = document.getElementById("musicToggle");
  const audio = document.getElementById("ourSong");
  const tooltip = document.getElementById("musicTooltip");

  if (!button || !audio) return;

  let hasTriedToPlay = false;

  audio.src = SETTINGS.songSrc;
  audio.loop = true;
  audio.preload = "none";
  audio.volume = 0.55;

  function updateMusicButton(isPlaying) {
    const label = isPlaying ? "Pause our song" : "Play our song";
    button.classList.toggle("is-playing", isPlaying);
    button.setAttribute("aria-pressed", String(isPlaying));
    button.setAttribute("aria-label", label);
    button.title = label;
    if (tooltip) tooltip.textContent = label;
  }

  updateMusicButton(false);

  button.addEventListener("click", async () => {
    if (audio.paused) {
      hasTriedToPlay = true;
      try {
        await audio.play();
        updateMusicButton(true);
      } catch (error) {
        updateMusicButton(false);
        showToast("Our song isn’t ready yet — add your MP3 at assets/music/with-a-smile.mp3 ♪");
      }
    } else {
      audio.pause();
      updateMusicButton(false);
    }
  });

  audio.addEventListener("play", () => updateMusicButton(true));
  audio.addEventListener("pause", () => updateMusicButton(false));
  audio.addEventListener("error", () => {
    if (hasTriedToPlay) {
      updateMusicButton(false);
      showToast("Our song isn’t ready yet — add your MP3 at assets/music/with-a-smile.mp3 ♪");
    }
  });
}

/* --------------------------------------------------------------------------
   10. FLOATING HEARTS & CONFETTI (closing button + date ticket)
   A gentle burst of hearts, blooms and confetti. Used by "Send a little
   love" and by the date ticket when she says "Yes!".
   -------------------------------------------------------------------------- */
const CELEBRATION_HEARTS = ["♥", "♥", "♡", "❀", "✦", "♥"];
const CELEBRATION_PALETTE = ["#c96f78", "#e39a94", "#e7b46e", "#8fa98a", "#b184a8", "#f2d7c2"];
let isCelebrating = false;

function throwCelebration(originElement, reducedMotionMessage = "Sending you a whole lot of love ♥") {
  const layer = document.getElementById("celebrationLayer");
  if (!layer) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // For visitors who prefer less motion, send a sweet message instead.
  if (reduceMotion.matches || typeof Element.prototype.animate !== "function") {
    showToast(reducedMotionMessage);
    return;
  }

  if (isCelebrating) return;
  isCelebrating = true;
  window.setTimeout(() => { isCelebrating = false; }, 1100);

  // Some pieces burst from the button that was pressed; the rest drift up from the bottom.
  const origin = originElement || document.getElementById("loveButton");
  const originBox = origin ? origin.getBoundingClientRect() : null;
  const hasOrigin = Boolean(originBox && originBox.width > 0 && originBox.height > 0);
  const originX = hasOrigin ? originBox.left + originBox.width / 2 : window.innerWidth / 2;
  const originY = hasOrigin ? originBox.top + originBox.height * 0.4 : window.innerHeight * 0.75;
  const originSpread = hasOrigin ? originBox.width * 0.55 : 120;
  const totalPieces = 40;

  for (let i = 0; i < totalPieces; i++) {
    const piece = document.createElement("span");
    const isConfetti = i % 5 === 3 || i % 5 === 4; // 40% confetti, 60% hearts & blooms
    const fromOrigin = i < 16;

    if (isConfetti) {
      piece.className = "confetti-piece";
      piece.style.background = CELEBRATION_PALETTE[i % CELEBRATION_PALETTE.length];
      const size = 6 + Math.random() * 6;
      piece.style.width = `${size}px`;
      piece.style.height = `${size * (0.45 + Math.random() * 1.1)}px`;
      piece.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
    } else {
      piece.className = "floating-heart";
      piece.textContent = CELEBRATION_HEARTS[i % CELEBRATION_HEARTS.length];
      piece.style.color = CELEBRATION_PALETTE[i % CELEBRATION_PALETTE.length];
      piece.style.fontSize = `${14 + Math.random() * 22}px`;
    }

    const startX = fromOrigin
      ? originX + (Math.random() - 0.5) * originSpread
      : Math.random() * window.innerWidth;
    const startY = fromOrigin
      ? originY
      : window.innerHeight * (0.82 + Math.random() * 0.16);

    piece.style.left = `${startX}px`;
    piece.style.top = `${startY}px`;
    layer.appendChild(piece);

    const viewportLimit = Math.min(window.innerWidth, window.innerHeight);
    const drift = (Math.random() - 0.5) * viewportLimit * 0.55;
    const rise = fromOrigin
      ? -(120 + Math.random() * viewportLimit * 0.52)
      : -(window.innerHeight * (0.55 + Math.random() * 0.42));
    const spin = (Math.random() - 0.5) * 280;
    const duration = 2800 + Math.random() * 2400;
    const delay = Math.random() * (fromOrigin ? 280 : 1000);

    const animation = piece.animate(
      [
        { transform: "translate3d(-50%, -50%, 0) scale(0.35) rotate(0deg)", opacity: 0 },
        { opacity: 1, offset: 0.12 },
        { opacity: 0.9, offset: 0.72 },
        {
          transform: `translate3d(calc(-50% + ${drift}px), calc(-50% + ${rise}px), 0) scale(${isConfetti ? 1 : 1.08}) rotate(${spin}deg)`,
          opacity: 0
        }
      ],
      {
        duration,
        delay,
        easing: "cubic-bezier(0.22, 0.62, 0.3, 1)",
        fill: "both"
      }
    );

    animation.addEventListener("finish", () => piece.remove());
    animation.addEventListener("cancel", () => piece.remove());
  }
}

function setupCelebration() {
  const button = document.getElementById("loveButton");
  if (!button) return;
  button.addEventListener("click", () => throwCelebration(button));
}

/* --------------------------------------------------------------------------
   11. DATE TICKET — "WILL YOU GO ON A DATE WITH ME?"
   Each "No" click shows a funny reply, makes "Yes!" grow a little, and
   shakes the "No" button. On the last reply "No" melts away. Clicking
   "Yes!" swaps the question for the "Date Approved!" card + confetti.
   -------------------------------------------------------------------------- */
// ✏️ EDIT: what the "No" button says on each click, in order.
const NO_TEXTS = [
  "seryuso?",
  "waya na gjud? 🥺",
  "isipaaaaaaa!",
  "lab pls?...",
  "Last chance!",
  "YESSSS!!!!!!!!!!!!!!!!!!!😤"
];

// ✏️ EDIT: the reaction line above the buttons on each "No" click, in order.
const NO_REACTIONS = [
  "huyyy huyat....seryusooo? 🥺",
  "nah kalainnnn huhu, isa paaaa!",
  "sakiters na ha💔",
  "let be there light in your heart hahahaha",
  "aynaaaaa, d mo nak love?",
  "ahh bahala kw ako rakn kw sundoon saijo...💘"
];

const YES_BASE_REM = 0.92; // starting text size of the "Yes!" button
const YES_GROWTH_REM = 0.13; // how much bigger "Yes!" gets after each "No"
const YES_MAX_GROWTH = 6; // it stops growing after this many "No" clicks

function setupDateInvite() {
  const ask = document.getElementById("dateAsk");
  const approved = document.getElementById("dateApproved");
  const yesButton = document.getElementById("dateYes");
  const noButton = document.getElementById("dateNo");
  const reaction = document.getElementById("dateReaction");
  const celebrateButton = document.getElementById("dateCelebrate");

  if (!ask || !approved || !yesButton || !noButton) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let noCount = 0;
  let isApproved = false;
  let hideNoTimer = null;

  // Restart a CSS animation class (used for the little pop and shake).
  function replayAnimation(element, className) {
    element.classList.remove(className);
    void element.offsetWidth; // forces the browser to notice the class was removed
    element.classList.add(className);
  }

  function showApproved() {
    if (isApproved) return;
    isApproved = true;
    ask.hidden = true;
    approved.hidden = false;

    // Bring the approved card into view, then move focus to its button.
    if (!reduceMotion.matches) {
      approved.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    celebrateButton?.focus({ preventScroll: true });
  }

  noButton.addEventListener("click", () => {
    if (isApproved) return;

    // Read the current step BEFORE counting this click.
    const step = Math.min(noCount, NO_TEXTS.length - 1);
    const isLastNo = noCount >= NO_TEXTS.length - 1;

    noButton.textContent = NO_TEXTS[step];
    if (reaction) reaction.textContent = NO_REACTIONS[step];

    // Every click makes "Yes!" bigger (font size + padding), up to a limit.
    noCount += 1;
    const growth = Math.min(noCount, YES_MAX_GROWTH);
    const isSmallScreen = window.innerWidth <= 520;
    const sizeBoost = isSmallScreen ? 0.08 : YES_GROWTH_REM;
    const padYBoost = isSmallScreen ? 0.1 : 0.14;
    const padXBoost = isSmallScreen ? 0.16 : 0.28;
    const maxFont = isSmallScreen ? 1.35 : 1.7;
    yesButton.style.fontSize = `${Math.min(maxFont, YES_BASE_REM + sizeBoost * growth)}rem`;
    yesButton.style.padding = `${1 + padYBoost * growth}rem ${Math.min(isSmallScreen ? 1.6 : 3.7, 2 + padXBoost * growth)}rem`;

    if (!reduceMotion.matches) {
      replayAnimation(yesButton, "is-popping");
      if (!isLastNo) replayAnimation(noButton, "is-shaking");
    }

    if (isLastNo) {
      // The "No" button gives up and melts away.
      window.clearTimeout(hideNoTimer);
      hideNoTimer = window.setTimeout(() => {
        noButton.classList.add("is-gone");
        hideNoTimer = window.setTimeout(() => {
          noButton.hidden = true;
        }, reduceMotion.matches ? 30 : 420);
      }, reduceMotion.matches ? 30 : 900);
    }
  });

  // Once each animation ends, remove its helper class so it can replay later.
  noButton.addEventListener("animationend", (event) => {
    if (event.animationName === "dateShake") noButton.classList.remove("is-shaking");
  });
  yesButton.addEventListener("animationend", (event) => {
    if (event.animationName === "datePop") yesButton.classList.remove("is-popping");
  });

  yesButton.addEventListener("click", () => {
    if (isApproved) return;
    window.clearTimeout(hideNoTimer);
    throwCelebration(yesButton, "Date approved — can’t wait to see you ♥");
    showApproved();
  });

  celebrateButton?.addEventListener("click", () => throwCelebration(celebrateButton));
}

/* --------------------------------------------------------------------------
   12. GENTLE SCROLL-IN ANIMATIONS
   Elements with class="reveal" fade upward the first time they appear.
   -------------------------------------------------------------------------- */
function setupReveal() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!revealItems.length) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  revealItems.forEach((item) => observer.observe(item));
}

/* --------------------------------------------------------------------------
   13. START THE SCRAPBOOK
   -------------------------------------------------------------------------- */
function initScrapbook() {
  fillInDetails();
  setupIntro();
  setupCounter();
  setupPostcard();
  setupGallery();
  setupReasons();
  setupDateInvite();
  setupMusic();
  setupCelebration();
  setupReveal();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initScrapbook);
} else {
  initScrapbook();
}
