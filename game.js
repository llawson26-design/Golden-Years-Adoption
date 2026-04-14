const state = {
  started: false,
  day: 1,
  money: 120,
  location: "home",
  matchesCompleted: 0,
  totalMatches: 0,
  furnishedItems: [],
  currentDay: null,
  selectedFamilyId: null,
  selectedDogId: null,
  logs: [],
  shopItems: [
    { id: "bed", name: "Neon Bed", price: 140, description: "A proper bed instead of an empty room." },
    { id: "poster", name: "Arcade Posters", price: 90, description: "Bright wall art for your once-barren place." },
    { id: "rug", name: "Rainbow Rug", price: 110, description: "A soft burst of 80s color under your feet." },
    { id: "couch", name: "Sunset Couch", price: 180, description: "A cozy couch for late-night TV and planning." },
    { id: "tv", name: "Chunky TV", price: 220, description: "The classic screen every retro home needs." },
    { id: "pet", name: "Pocket Pet", price: 160, description: "A little companion waiting for you at home." },
    { id: "car", name: "Used Hatchback", price: 260, description: "Travel in style and hear a stronger engine note." }
  ],
  familyPuzzle: {
    familyId: null,
    tiles: [],
    revealed: [],
    matched: []
  },
  dogPuzzle: {
    dogId: null,
    marker: 0,
    direction: 1,
    running: false,
    successes: 0,
    complete: false
  }
};

const traitPool = [
  "calm",
  "playful",
  "cuddly",
  "patient",
  "gentle",
  "quiet",
  "social",
  "independent",
  "routine-loving",
  "outdoorsy"
];

const familySituations = [
  "small apartment",
  "big backyard",
  "works from home",
  "retired couple",
  "young children",
  "first-time adopter",
  "active weekends",
  "quiet household",
  "frequent visitors",
  "needs low-energy dog"
];

const dogArchetypes = [
  {
    name: "Mabel",
    look: { fur: "#d7a476", ear: "#945e36" },
    traitBias: ["calm", "gentle", "routine-loving", "quiet"],
    miniGame: "Treat Timing"
  },
  {
    name: "Otis",
    look: { fur: "#b7b7b7", ear: "#616161" },
    traitBias: ["patient", "cuddly", "quiet", "social"],
    miniGame: "Leash Rhythm"
  },
  {
    name: "Juniper",
    look: { fur: "#f0d58c", ear: "#a77f2f" },
    traitBias: ["playful", "social", "outdoorsy", "gentle"],
    miniGame: "Toy Toss"
  },
  {
    name: "Rufus",
    look: { fur: "#805738", ear: "#4f3117" },
    traitBias: ["independent", "routine-loving", "calm", "patient"],
    miniGame: "Snack Catch"
  },
  {
    name: "Clover",
    look: { fur: "#fff2e5", ear: "#cd9f77" },
    traitBias: ["cuddly", "gentle", "quiet", "calm"],
    miniGame: "Brush Burst"
  },
  {
    name: "Baxter",
    look: { fur: "#1c1b20", ear: "#444255" },
    traitBias: ["social", "playful", "outdoorsy", "patient"],
    miniGame: "Fetch Sprint"
  },
  {
    name: "Sage",
    look: { fur: "#ca8f63", ear: "#83502b" },
    traitBias: ["quiet", "independent", "gentle", "routine-loving"],
    miniGame: "Calm Walk"
  },
  {
    name: "Peaches",
    look: { fur: "#ffcfb0", ear: "#b7734c" },
    traitBias: ["cuddly", "social", "playful", "gentle"],
    miniGame: "Treat Tap"
  }
];

const peoplePalette = [
  { skin: "#f1c6a8", hair: "#4c2926", shirt: "#ff7e67" },
  { skin: "#d9a88d", hair: "#171523", shirt: "#54f2df" },
  { skin: "#8b5f43", hair: "#1a1111", shirt: "#ffd84f" },
  { skin: "#f4d4bc", hair: "#71482b", shirt: "#9f8cff" },
  { skin: "#b87b55", hair: "#202020", shirt: "#ff4db8" }
];

const sceneMeta = {
  home: {
    title: "Player Home",
    directions: "Start your day here, check your earnings, and admire new upgrades as your empty room slowly becomes a real home.",
    tip: "Correct matches are your fastest way to earn money for furniture, decor, pets, and your car."
  },
  shop: {
    title: "Retro Home Shop",
    directions: "Buy upgrades here with the money you earn from successful placements for senior dogs.",
    tip: "A car is expensive, but it changes the travel vibe and makes your home feel more complete."
  },
  checkin: {
    title: "Adoption Center Check-In",
    directions: "Pick a family and solve a quick memory puzzle to unlock their wants, needs, and household situation.",
    tip: "Every family profile has three hidden clues. Reveal them before heading to the kennels."
  },
  kennels: {
    title: "Kennels",
    directions: "Visit each dog’s kennel and complete their mini-game to learn their personality and ideal home style.",
    tip: "Listen for bark effects here and use the clue notebook to compare dogs side by side."
  },
  match: {
    title: "Match Desk",
    directions: "Select one family, choose the dog that fits them best, and lock in the adoption to earn your reward.",
    tip: "You’ll earn the biggest payout when you reveal enough clues and pick the designated best match."
  }
};

const ui = {};
let barkInterval = null;
let timingLoop = null;

document.addEventListener("DOMContentLoaded", () => {
  ui.startScreen = document.getElementById("start-screen");
  ui.startButton = document.getElementById("start-button");
  ui.gameShell = document.getElementById("game-shell");
  ui.dayTitle = document.getElementById("day-title");
  ui.moneyDisplay = document.getElementById("money-display");
  ui.locationDisplay = document.getElementById("location-display");
  ui.matchesDisplay = document.getElementById("matches-display");
  ui.sceneTitle = document.getElementById("scene-title");
  ui.sceneStage = document.getElementById("scene-stage");
  ui.queuePanel = document.getElementById("queue-panel");
  ui.notebookPanel = document.getElementById("notebook-panel");
  ui.logPanel = document.getElementById("log-panel");
  ui.tipsText = document.getElementById("tips-text");
  ui.directionsText = document.getElementById("directions-text");
  ui.travelOverlay = document.getElementById("travel-overlay");
  ui.travelDestination = document.getElementById("travel-destination");
  ui.nextDayButton = document.getElementById("next-day-button");
  ui.mapButtons = Array.from(document.querySelectorAll(".map-button"));

  ui.startButton.addEventListener("click", startGame);
  ui.nextDayButton.addEventListener("click", advanceDay);

  ui.mapButtons.forEach((button) => {
    button.addEventListener("click", () => travelTo(button.dataset.location));
  });

  addLog("Welcome to Golden Year Adoptions. Your first shift is ready.");
});

function startGame() {
  if (state.started) {
    return;
  }
  state.started = true;
  ui.startScreen.classList.add("hidden");
  ui.gameShell.classList.remove("hidden");
  startDay(1);
  playSound("start");
}

function startDay(day) {
  state.day = day;
  state.selectedDogId = null;
  state.selectedFamilyId = null;
  state.matchesCompleted = 0;
  state.currentDay = generateDay(day);
  state.totalMatches = state.currentDay.families.length;
  addLog(`Day ${day} has started. ${state.totalMatches} families are waiting.`);
  renderAll();
  travelTo("home", true);
}

function generateDay(day) {
  const count = Math.min(2 + day, 8);
  const shuffledDogs = shuffleArray([...dogArchetypes]).slice(0, count).map((base, index) => {
    const traits = uniqueTraits(base.traitBias, 3);
    return {
      id: `dog-${day}-${index}`,
      name: base.name,
      look: base.look,
      traits,
      clueText: [
        `${base.name} shines when the room feels ${traits[0]}.`,
        `${base.name} does best with a ${traits[1]} family rhythm.`,
        `${base.name} also shows a ${traits[2]} side.`
      ],
      miniGame: base.miniGame,
      revealed: false,
      matched: false
    };
  });

  const families = shuffledDogs.map((dog, index) => {
    const palette = peoplePalette[(day + index) % peoplePalette.length];
    const desires = uniqueTraits(dog.traits, 2);
    const extraNeed = uniqueRandom(familySituations.filter((item) => !desires.includes(item)));
    return {
      id: `family-${day}-${index}`,
      name: familyName(day, index),
      palette,
      desiredTraits: desires,
      situations: [situationFromTraits(dog.traits[0]), extraNeed],
      hiddenClues: [
        `Looking for a ${desires[0]} senior dog.`,
        `Their home situation: ${situationFromTraits(dog.traits[1])}.`,
        `Bonus need: ${extraNeed}.`
      ],
      revealedClues: 0,
      puzzleDone: false,
      matched: false,
      bestDogId: dog.id
    };
  });

  return { dogs: shuffledDogs, families };
}

function familyName(day, index) {
  const names = [
    "The Carter Family",
    "Mia and Elias",
    "Grandma Rose",
    "Jordan and Kit",
    "The Alvarez Home",
    "Noah and Priya",
    "The Kim Family",
    "Tess and Rowan"
  ];
  return names[(day + index) % names.length];
}

function situationFromTraits(trait) {
  const map = {
    calm: "quiet household",
    playful: "active weekends",
    cuddly: "works from home",
    patient: "young children",
    gentle: "first-time adopter",
    quiet: "small apartment",
    social: "frequent visitors",
    independent: "retired couple",
    "routine-loving": "needs low-energy dog",
    outdoorsy: "big backyard"
  };
  return map[trait] || uniqueRandom(familySituations);
}

function uniqueTraits(preferred, count) {
  const combined = shuffleArray([...preferred, ...traitPool]);
  return [...new Set(combined)].slice(0, count);
}

function uniqueRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function travelTo(location, skipOverlay = false) {
  state.location = location;
  clearKennelAudio();
  if (skipOverlay) {
    renderAll();
    if (location === "kennels") {
      startKennelAudio();
    }
    return;
  }

  ui.travelDestination.textContent = sceneMeta[location].title;
  ui.travelOverlay.classList.remove("hidden");
  playSound(location === "kennels" ? "walkFast" : "walk");

  window.setTimeout(() => {
    ui.travelOverlay.classList.add("hidden");
    renderAll();
    if (location === "kennels") {
      startKennelAudio();
    }
  }, 1750);
}

function renderAll() {
  updateHud();
  renderScene();
  renderQueue();
  renderNotebook();
  renderLog();
}

function updateHud() {
  const meta = sceneMeta[state.location];
  ui.dayTitle.textContent = state.day > 7 ? "Week Complete" : `Day ${state.day}`;
  ui.moneyDisplay.textContent = `$${state.money}`;
  ui.locationDisplay.textContent = meta.title;
  ui.matchesDisplay.textContent = `${state.matchesCompleted} / ${state.totalMatches}`;
  ui.sceneTitle.textContent = meta.title;
  ui.directionsText.textContent = meta.directions;
  ui.tipsText.textContent = meta.tip;
  ui.mapButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.location === state.location);
  });

  const canAdvance = state.day <= 7 && state.matchesCompleted === state.totalMatches;
  ui.nextDayButton.classList.toggle("hidden", !canAdvance);
  if (state.day > 7) {
    ui.nextDayButton.classList.add("hidden");
  }
}

function renderScene() {
  if (state.day > 7) {
    ui.sceneStage.innerHTML = renderFinale();
    return;
  }

  switch (state.location) {
    case "home":
      ui.sceneStage.innerHTML = renderHome();
      break;
    case "shop":
      ui.sceneStage.innerHTML = renderShop();
      break;
    case "checkin":
      ui.sceneStage.innerHTML = renderCheckIn();
      break;
    case "kennels":
      ui.sceneStage.innerHTML = renderKennels();
      break;
    case "match":
      ui.sceneStage.innerHTML = renderMatchDesk();
      break;
    default:
      ui.sceneStage.innerHTML = "<p>Unknown location.</p>";
  }

  bindSceneActions();
}

function renderHome() {
  const items = state.furnishedItems.map((itemId) => `<span class="tag">${findShopItem(itemId).name}</span>`).join("") || "<span class='tag'>Empty room</span>";
  const furniture = state.furnishedItems.map((itemId) => `<div class="furnish ${itemId}"></div>`).join("");
  return `
    <div class="hero-room">
      <div class="room-visual">
        <div class="sun-grid"></div>
        <div class="room-floor"></div>
        <div class="furniture-layer">${furniture}</div>
      </div>
      <div class="home-copy">
        <h4>Your starter apartment</h4>
        <p>
          You begin each day here. It starts empty and barren on purpose, and every good adoption
          helps you turn it into a warmer space.
        </p>
        <p class="cash-highlight">Current money: $${state.money}</p>
        <div class="item-row">${items}</div>
        <div class="button-row">
          <button class="action-button" data-go="shop">Visit the shop</button>
          <button class="action-button" data-go="checkin">Head to check-in</button>
        </div>
      </div>
    </div>
  `;
}

function renderShop() {
  const cards = state.shopItems.map((item) => {
    const owned = state.furnishedItems.includes(item.id);
    const disabled = owned || state.money < item.price;
    return `
      <article class="shop-card">
        <h4>${item.name}</h4>
        <p class="price-line">$${item.price}</p>
        <p>${item.description}</p>
        <button class="action-button" data-buy="${item.id}" ${disabled ? "disabled" : ""}>
          ${owned ? "Owned" : state.money < item.price ? "Not enough cash" : "Buy item"}
        </button>
      </article>
    `;
  }).join("");

  return `
    <div class="shop-visual location-copy">
      <h4>Retro Home Shop</h4>
      <p>
        Use your adoption earnings to personalize your home. The stock changes your room visually as
        soon as you buy it.
      </p>
      <div class="shop-grid">${cards}</div>
    </div>
  `;
}

function renderCheckIn() {
  const familyCards = state.currentDay.families.map((family) => {
    const clueList = family.hiddenClues.map((clue, index) => {
      const visible = index < family.revealedClues;
      return `<span class="trait-pill">${visible ? clue : "Hidden clue"}</span>`;
    }).join("");

    return `
      <article class="character-card family-card">
        <div class="portrait">
          ${personAvatar(family.palette)}
        </div>
        <h4>${family.name}</h4>
        <p class="small-copy">${family.puzzleDone ? "Profile unlocked" : "Solve puzzle to reveal clues"}</p>
        <div class="item-row">${clueList}</div>
        <div class="card-actions">
          <button class="action-button" data-family-puzzle="${family.id}" ${family.puzzleDone ? "disabled" : ""}>
            ${family.puzzleDone ? "Complete" : "Play clue puzzle"}
          </button>
          <button class="action-button" data-select-family="${family.id}">
            ${state.selectedFamilyId === family.id ? "Selected" : "Select for matching"}
          </button>
        </div>
      </article>
    `;
  }).join("");

  const puzzlePanel = renderFamilyPuzzle();

  return `
    <div class="checkin-visual">
      <div class="location-copy">
        <h4>Meet incoming adopters</h4>
        <p>
          Every family has hidden wants and life details. Complete the memory puzzle to fully unlock
          their profile before making your recommendation.
        </p>
      </div>
      ${puzzlePanel}
      <div class="character-grid">${familyCards}</div>
    </div>
  `;
}

function renderFamilyPuzzle() {
  if (!state.familyPuzzle.familyId) {
    return `
      <div class="scene-card queue-card">
        <strong>Family clue puzzle</strong>
        <p>Choose a family and start their memory puzzle. Match all four symbol pairs to reveal their full profile.</p>
      </div>
    `;
  }

  const family = state.currentDay.families.find((entry) => entry.id === state.familyPuzzle.familyId);
  const tiles = state.familyPuzzle.tiles.map((tile, index) => {
    const shown = state.familyPuzzle.revealed.includes(index) || state.familyPuzzle.matched.includes(index);
    const className = state.familyPuzzle.matched.includes(index) ? "memory-tile matched" : shown ? "memory-tile revealed" : "memory-tile";
    return `
      <button class="${className}" data-memory-index="${index}">
        ${shown ? tile : "?"}
      </button>
    `;
  }).join("");

  return `
    <div class="scene-card queue-card">
      <strong>Now unlocking: ${family.name}</strong>
      <p>Match the eight tiles to uncover all three clues. Two tiles flip at a time.</p>
      <div class="memory-grid">${tiles}</div>
    </div>
  `;
}

function renderKennels() {
  const kennelCards = state.currentDay.dogs.map((dog) => {
    const clues = dog.clueText.map((text, index) => `<span class="trait-pill">${dog.revealed ? text : `Trait clue ${index + 1}`}</span>`).join("");
    return `
      <article class="kennel-card">
        <div class="portrait">
          ${dogAvatar(dog.look)}
        </div>
        <h4>${dog.name}</h4>
        <p class="small-copy">${dog.miniGame}</p>
        <div class="item-row">${clues}</div>
        <div class="card-actions">
          <button class="action-button" data-dog-puzzle="${dog.id}" ${dog.revealed ? "disabled" : ""}>
            ${dog.revealed ? "Clues unlocked" : "Play kennel mini-game"}
          </button>
          <button class="action-button" data-select-dog="${dog.id}">
            ${state.selectedDogId === dog.id ? "Selected" : "Select dog"}
          </button>
        </div>
      </article>
    `;
  }).join("");

  return `
    <div class="kennel-visual">
      <div class="location-copy">
        <h4>Discover each senior dog</h4>
        <p>
          Each kennel has a fun reaction game. Hit the timing zone three times to reveal the dog’s
          personality and housing fit.
        </p>
      </div>
      ${renderDogPuzzle()}
      <div class="character-grid">${kennelCards}</div>
    </div>
  `;
}

function renderDogPuzzle() {
  if (!state.dogPuzzle.dogId) {
    return `
      <div class="scene-card queue-card">
        <strong>Kennel mini-game</strong>
        <p>Pick a dog and play their reaction challenge. Press the action button when the marker is inside the green zone.</p>
      </div>
    `;
  }

  const dog = state.currentDay.dogs.find((entry) => entry.id === state.dogPuzzle.dogId);
  const markerPosition = `${state.dogPuzzle.marker}%`;
  return `
    <div class="scene-card queue-card">
      <strong>${dog.name}: ${dog.miniGame}</strong>
      <p>Land inside the zone 3 times. Current streak: ${state.dogPuzzle.successes} / 3.</p>
      <div class="timing-track">
        <div class="timing-zone"></div>
        <div id="timing-marker" class="timing-marker" style="left: ${markerPosition};"></div>
      </div>
      <div class="button-row">
        <button class="action-button" data-hit-marker="true">Catch the moment</button>
      </div>
    </div>
  `;
}

function renderMatchDesk() {
  const families = state.currentDay.families.map((family) => `
    <article class="match-card">
      <h4>${family.name}</h4>
      <p>${family.matched ? "Matched" : family.puzzleDone ? "Profile ready" : "Need more clues"}</p>
      <div class="item-row">
        ${family.hiddenClues.map((clue, index) => `<span class="trait-pill">${index < family.revealedClues ? clue : "?"}</span>`).join("")}
      </div>
      <div class="match-actions">
        <button class="action-button" data-select-family="${family.id}" ${family.matched ? "disabled" : ""}>
          ${state.selectedFamilyId === family.id ? "Selected family" : "Choose family"}
        </button>
      </div>
    </article>
  `).join("");

  const dogs = state.currentDay.dogs.map((dog) => `
    <article class="match-card">
      <h4>${dog.name}</h4>
      <p>${dog.matched ? "Already adopted" : dog.revealed ? "Traits unlocked" : "Need kennel clues"}</p>
      <div class="item-row">
        ${dog.clueText.map((text, index) => `<span class="trait-pill">${dog.revealed ? text : `? ${index + 1}`}</span>`).join("")}
      </div>
      <div class="match-actions">
        <button class="action-button" data-select-dog="${dog.id}" ${dog.matched ? "disabled" : ""}>
          ${state.selectedDogId === dog.id ? "Selected dog" : "Choose dog"}
        </button>
      </div>
    </article>
  `).join("");

  const selectedFamily = state.currentDay.families.find((entry) => entry.id === state.selectedFamilyId);
  const selectedDog = state.currentDay.dogs.find((entry) => entry.id === state.selectedDogId);
  const canSubmit = selectedFamily && selectedDog && !selectedFamily.matched && !selectedDog.matched;

  return `
    <div class="match-visual">
      <div class="location-copy">
        <h4>Finalize the adoption</h4>
        <p>
          Make your recommendation here. The best payouts come from full clue discovery and the best
          personality fit between family and dog.
        </p>
      </div>
      <div class="scene-card queue-card">
        <strong>Current pairing</strong>
        <p>Family: ${selectedFamily ? selectedFamily.name : "None selected"} | Dog: ${selectedDog ? selectedDog.name : "None selected"}</p>
        <button class="action-button" data-submit-match="true" ${canSubmit ? "" : "disabled"}>Confirm match</button>
      </div>
      <div class="match-grid">
        <div>
          <h4>Families</h4>
          <div class="match-grid">${families}</div>
        </div>
        <div>
          <h4>Dogs</h4>
          <div class="match-grid">${dogs}</div>
        </div>
      </div>
    </div>
  `;
}

function renderQueue() {
  if (state.day > 7) {
    ui.queuePanel.innerHTML = `
      <div class="queue-card done">
        <strong>Week complete</strong>
        <p>You successfully finished all seven days and built a better future for every senior dog you placed.</p>
      </div>
    `;
    return;
  }

  const totalFamilies = state.currentDay.families.length;
  const unlockedFamilies = state.currentDay.families.filter((family) => family.puzzleDone).length;
  const unlockedDogs = state.currentDay.dogs.filter((dog) => dog.revealed).length;
  const completed = state.matchesCompleted === state.totalMatches;
  ui.queuePanel.innerHTML = `
    <div class="queue-card ${unlockedFamilies === totalFamilies ? "done" : ""}">
      <strong>Check-In Profiles</strong>
      <p>${unlockedFamilies} / ${totalFamilies} families fully unlocked.</p>
    </div>
    <div class="queue-card ${unlockedDogs === totalFamilies ? "done" : ""}">
      <strong>Kennel Traits</strong>
      <p>${unlockedDogs} / ${totalFamilies} dogs fully discovered.</p>
    </div>
    <div class="queue-card ${completed ? "done" : ""}">
      <strong>Adoptions Completed</strong>
      <p>${state.matchesCompleted} / ${state.totalMatches} successful recommendations this day.</p>
    </div>
  `;
}

function renderNotebook() {
  if (state.day > 7) {
    ui.notebookPanel.innerHTML = `
      <div class="note-card">
        <strong>House upgrades</strong>
        <p>${state.furnishedItems.length ? state.furnishedItems.map((itemId) => findShopItem(itemId).name).join(", ") : "No upgrades purchased."}</p>
      </div>
    `;
    return;
  }

  const familyNotes = state.currentDay.families.map((family) => `
    <div class="note-card">
      <strong>${family.name}</strong>
      <p>${family.hiddenClues.map((clue, index) => index < family.revealedClues ? clue : "Hidden clue").join(" | ")}</p>
    </div>
  `).join("");

  const dogNotes = state.currentDay.dogs.map((dog) => `
    <div class="note-card">
      <strong>${dog.name}</strong>
      <p>${dog.revealed ? dog.clueText.join(" | ") : "Traits still hidden."}</p>
    </div>
  `).join("");

  ui.notebookPanel.innerHTML = familyNotes + dogNotes;
}

function renderLog() {
  ui.logPanel.innerHTML = state.logs.slice(0, 8).map((entry) => `
    <div class="log-entry">
      <strong>${entry.title}</strong>
      <p>${entry.body}</p>
    </div>
  `).join("");
}

function bindSceneActions() {
  document.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => travelTo(button.dataset.go));
  });

  document.querySelectorAll("[data-buy]").forEach((button) => {
    button.addEventListener("click", () => buyItem(button.dataset.buy));
  });

  document.querySelectorAll("[data-family-puzzle]").forEach((button) => {
    button.addEventListener("click", () => beginFamilyPuzzle(button.dataset.familyPuzzle));
  });

  document.querySelectorAll("[data-memory-index]").forEach((button) => {
    button.addEventListener("click", () => flipMemoryTile(Number(button.dataset.memoryIndex)));
  });

  document.querySelectorAll("[data-dog-puzzle]").forEach((button) => {
    button.addEventListener("click", () => beginDogPuzzle(button.dataset.dogPuzzle));
  });

  document.querySelectorAll("[data-hit-marker]").forEach((button) => {
    button.addEventListener("click", hitTimingZone);
  });

  document.querySelectorAll("[data-select-family]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedFamilyId = button.dataset.selectFamily;
      playSound("blip");
      renderAll();
    });
  });

  document.querySelectorAll("[data-select-dog]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedDogId = button.dataset.selectDog;
      playSound("bark");
      renderAll();
    });
  });

  document.querySelectorAll("[data-submit-match]").forEach((button) => {
    button.addEventListener("click", submitMatch);
  });
}

function buyItem(itemId) {
  const item = findShopItem(itemId);
  if (!item || state.furnishedItems.includes(itemId) || state.money < item.price) {
    return;
  }
  state.money -= item.price;
  state.furnishedItems.push(itemId);
  addLog("Shop purchase", `You bought ${item.name} for $${item.price}.`);
  playSound("buy");
  renderAll();
}

function findShopItem(itemId) {
  return state.shopItems.find((item) => item.id === itemId);
}

function beginFamilyPuzzle(familyId) {
  const family = state.currentDay.families.find((entry) => entry.id === familyId);
  if (!family || family.puzzleDone) {
    return;
  }

  const symbols = shuffleArray(["★", "★", "◆", "◆", "♥", "♥", "☼", "☼"]);
  state.familyPuzzle = {
    familyId,
    tiles: symbols,
    revealed: [],
    matched: []
  };
  addLog("Check-In Puzzle", `Started unlocking clues for ${family.name}.`);
  playSound("blip");
  renderAll();
}

function flipMemoryTile(index) {
  const puzzle = state.familyPuzzle;
  if (!puzzle.familyId || puzzle.revealed.includes(index) || puzzle.matched.includes(index) || puzzle.revealed.length === 2) {
    return;
  }

  puzzle.revealed.push(index);
  playSound("tick");
  renderAll();

  if (puzzle.revealed.length < 2) {
    return;
  }

  const [first, second] = puzzle.revealed;
  const match = puzzle.tiles[first] === puzzle.tiles[second];
  if (match) {
    puzzle.matched.push(first, second);
    puzzle.revealed = [];
    playSound("success");
    const family = state.currentDay.families.find((entry) => entry.id === puzzle.familyId);
    family.revealedClues = Math.min(3, family.revealedClues + 1);

    if (puzzle.matched.length === puzzle.tiles.length) {
      family.puzzleDone = true;
      family.revealedClues = 3;
      addLog("Profile complete", `${family.name}'s full family profile is now visible.`);
      state.familyPuzzle.familyId = null;
    }
    renderAll();
  } else {
    window.setTimeout(() => {
      puzzle.revealed = [];
      playSound("error");
      renderAll();
    }, 700);
  }
}

function beginDogPuzzle(dogId) {
  const dog = state.currentDay.dogs.find((entry) => entry.id === dogId);
  if (!dog || dog.revealed) {
    return;
  }

  clearTimingLoop();
  state.dogPuzzle = {
    dogId,
    marker: 0,
    direction: 1,
    running: true,
    successes: 0,
    complete: false
  };
  renderAll();
  timingLoop = window.setInterval(() => {
    const puzzle = state.dogPuzzle;
    if (!puzzle.running) {
      return;
    }
    puzzle.marker += puzzle.direction * 4;
    if (puzzle.marker >= 92 || puzzle.marker <= 0) {
      puzzle.direction *= -1;
    }
    updateTimingMarker();
  }, 70);
  addLog("Kennel game", `${dog.name}'s mini-game is active. Time your click carefully.`);
  playSound("bark");
  updateTimingMarker();
}

function hitTimingZone() {
  if (!state.dogPuzzle.dogId || !state.dogPuzzle.running) {
    return;
  }

  const marker = state.dogPuzzle.marker;
  const inZone = marker >= 38 && marker <= 62;
  if (inZone) {
    state.dogPuzzle.successes += 1;
    playSound("success");
    if (state.dogPuzzle.successes >= 3) {
      finishDogPuzzle();
      return;
    }
  } else {
    state.dogPuzzle.successes = Math.max(0, state.dogPuzzle.successes - 1);
    playSound("error");
  }
  renderAll();
}

function finishDogPuzzle() {
  const dog = state.currentDay.dogs.find((entry) => entry.id === state.dogPuzzle.dogId);
  if (!dog) {
    return;
  }

  dog.revealed = true;
  clearTimingLoop();
  state.dogPuzzle = {
    dogId: null,
    marker: 0,
    direction: 1,
    running: false,
    successes: 0,
    complete: true
  };
  addLog("Dog clues revealed", `${dog.name}'s personality has been fully uncovered.`);
  playSound("win");
  renderAll();
}

function submitMatch() {
  const family = state.currentDay.families.find((entry) => entry.id === state.selectedFamilyId);
  const dog = state.currentDay.dogs.find((entry) => entry.id === state.selectedDogId);
  if (!family || !dog || family.matched || dog.matched) {
    return;
  }

  const clueBonus = family.revealedClues * 20 + (dog.revealed ? 60 : 0);
  const correct = family.bestDogId === dog.id;
  const compatibility = scoreCompatibility(family, dog);
  const baseReward = correct ? 170 : 70 + compatibility * 12;
  const reward = Math.max(60, Math.round(baseReward + clueBonus));

  family.matched = true;
  dog.matched = true;
  state.matchesCompleted += 1;
  state.money += reward;

  addLog(
    correct ? "Perfect match" : "Match submitted",
    `${family.name} adopted ${dog.name}. You earned $${reward}${correct ? " for nailing the best fit." : "."}`
  );

  playSound(correct ? "win" : "success");
  state.selectedFamilyId = null;
  state.selectedDogId = null;
  renderAll();
}

function scoreCompatibility(family, dog) {
  let score = 0;
  family.desiredTraits.forEach((trait) => {
    if (dog.traits.includes(trait)) {
      score += 3;
    }
  });
  family.situations.forEach((need) => {
    if (dog.clueText.join(" ").includes(need.split(" ")[0])) {
      score += 1;
    }
  });
  return score;
}

function advanceDay() {
  if (state.day >= 7) {
    state.day = 8;
    clearKennelAudio();
    renderAll();
    return;
  }
  playSound("start");
  startDay(state.day + 1);
}

function renderFinale() {
  return `
    <div class="finale">
      <h3>Week Complete</h3>
      <p>You completed all 7 days at the adoption center and helped senior dogs find better homes.</p>
      <p>You finished with <span class="cash-highlight">$${state.money}</span> and upgraded your home with ${state.furnishedItems.length} items.</p>
      <div class="item-row">
        ${state.furnishedItems.length ? state.furnishedItems.map((itemId) => `<span class="tag">${findShopItem(itemId).name}</span>`).join("") : "<span class='tag'>No upgrades purchased</span>"}
      </div>
    </div>
  `;
}

function addLog(title, body = "") {
  const entry = typeof body === "string" && body
    ? { title, body }
    : { title: "Update", body: title };
  state.logs.unshift(entry);
}

function personAvatar(palette) {
  return `
    <div class="person-avatar" style="--skin:${palette.skin}; --hair:${palette.hair}; --shirt:${palette.shirt};">
      <span class="hair"></span>
      <span class="head"></span>
      <span class="body"></span>
    </div>
  `;
}

function dogAvatar(look) {
  return `
    <div class="dog-avatar" style="--fur:${look.fur}; --ear:${look.ear};">
      <span class="ear left"></span>
      <span class="ear right"></span>
      <span class="face"></span>
      <span class="snout"></span>
    </div>
  `;
}

function clearKennelAudio() {
  if (barkInterval) {
    window.clearInterval(barkInterval);
    barkInterval = null;
  }
}

function startKennelAudio() {
  clearKennelAudio();
  barkInterval = window.setInterval(() => playSound("barkSoft"), 4200);
}

function clearTimingLoop() {
  if (timingLoop) {
    window.clearInterval(timingLoop);
    timingLoop = null;
  }
}

function updateTimingMarker() {
  const marker = document.getElementById("timing-marker");
  if (marker) {
    marker.style.left = `${state.dogPuzzle.marker}%`;
  }
}

function playSound(type) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    return;
  }

  if (!playSound.ctx) {
    playSound.ctx = new AudioCtx();
  }

  const ctx = playSound.ctx;
  if (ctx.state === "suspended") {
    ctx.resume();
  }

  const now = ctx.currentTime;
  const notes = soundProfile(type);
  notes.forEach((note, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = note.wave;
    osc.frequency.setValueAtTime(note.freq, now + index * 0.03);
    gain.gain.setValueAtTime(0.0001, now + index * 0.03);
    gain.gain.exponentialRampToValueAtTime(note.volume, now + index * 0.03 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.03 + note.length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + index * 0.03);
    osc.stop(now + index * 0.03 + note.length + 0.02);
  });
}

function soundProfile(type) {
  const library = {
    start: [
      { freq: 392, wave: "square", volume: 0.08, length: 0.14 },
      { freq: 523, wave: "square", volume: 0.07, length: 0.16 },
      { freq: 659, wave: "triangle", volume: 0.06, length: 0.24 }
    ],
    walk: [
      { freq: 110, wave: "square", volume: 0.05, length: 0.08 },
      { freq: 95, wave: "square", volume: 0.04, length: 0.08 },
      { freq: 110, wave: "square", volume: 0.05, length: 0.08 }
    ],
    walkFast: [
      { freq: 130, wave: "square", volume: 0.05, length: 0.06 },
      { freq: 98, wave: "square", volume: 0.05, length: 0.06 },
      { freq: 130, wave: "square", volume: 0.05, length: 0.06 },
      { freq: 98, wave: "square", volume: 0.05, length: 0.06 }
    ],
    bark: [
      { freq: 180, wave: "sawtooth", volume: 0.08, length: 0.07 },
      { freq: 140, wave: "square", volume: 0.06, length: 0.07 }
    ],
    barkSoft: [
      { freq: 220, wave: "triangle", volume: 0.03, length: 0.08 },
      { freq: 165, wave: "triangle", volume: 0.025, length: 0.08 }
    ],
    buy: [
      { freq: 523, wave: "triangle", volume: 0.07, length: 0.1 },
      { freq: 659, wave: "triangle", volume: 0.06, length: 0.1 }
    ],
    tick: [
      { freq: 600, wave: "square", volume: 0.045, length: 0.06 }
    ],
    blip: [
      { freq: 740, wave: "square", volume: 0.05, length: 0.08 }
    ],
    success: [
      { freq: 523, wave: "square", volume: 0.06, length: 0.08 },
      { freq: 659, wave: "triangle", volume: 0.05, length: 0.12 }
    ],
    win: [
      { freq: 523, wave: "triangle", volume: 0.06, length: 0.1 },
      { freq: 659, wave: "triangle", volume: 0.06, length: 0.12 },
      { freq: 784, wave: "triangle", volume: 0.06, length: 0.2 }
    ],
    error: [
      { freq: 200, wave: "sawtooth", volume: 0.04, length: 0.08 },
      { freq: 160, wave: "sawtooth", volume: 0.04, length: 0.1 }
    ]
  };
  return library[type] || library.blip;
}

function shuffleArray(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
  }
  return copy;
}
