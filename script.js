// BOOK COLLECTION

let books = JSON.parse(localStorage.getItem("myBooks")) || [];
let completedBooks = JSON.parse(localStorage.getItem("completedBooks")) || [];

// IMPORT LIBIB CSV

const libibFile = document.getElementById("libibFile");

libibFile.addEventListener("change", function (event) {
  const file = event.target.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = function (e) {
    const rows = e.target.result.split(/\r?\n/);

    const headers = parseCSVRow(rows[0]);

    const titleIndex = headers.indexOf("Book Title");
    const authorIndex = headers.indexOf("Author");

    if (titleIndex === -1 || authorIndex === -1) {
      alert("This doesn't look like a valid Libib CSV file.");
      return;
    }

    let imported = 0;

    rows.slice(1).forEach(function (row) {
      if (!row.trim()) return;

      const columns = parseCSVRow(row);

      const title = columns[titleIndex]?.trim();
      const author = columns[authorIndex]?.trim();

      if (!title) return;

      const alreadyExists = [...books, ...completedBooks].some(
        (book) => book.title.toLowerCase() === title.toLowerCase(),
      );

      if (!alreadyExists) {
        books.push({
          title: title,
          author: author,
        });

        imported++;
      }
    });

    saveBooks();
    renderBooks();

    alert(imported + " books imported successfully!");

    libibFile.value = "";
  };

  reader.readAsText(file);
});

// READ CSV ROWS

function parseCSVRow(row) {
  const values = [];
  let value = "";
  let insideQuotes = false;

  for (let i = 0; i < row.length; i++) {
    const char = row[i];

    if (char === '"') {
      if (insideQuotes && row[i + 1] === '"') {
        value += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === "," && !insideQuotes) {
      values.push(value);
      value = "";
    } else {
      value += char;
    }
  }

  values.push(value);
  return values;
}

// SAVE BOOKS

function saveBooks() {
  localStorage.setItem("myBooks", JSON.stringify(books));
  localStorage.setItem("completedBooks", JSON.stringify(completedBooks));
}

// ADD A BOOK

const bookForm = document.getElementById("bookForm");

bookForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const title = document.getElementById("bookTitle").value.trim();
  const author = document.getElementById("bookAuthor").value.trim();

  if (!title) return;

  books.push({
    title: title,
    author: author,
  });

  saveBooks();
  renderBooks();

  bookForm.reset();
});

// DISPLAY BOOKS

function renderBooks() {
  const bookList = document.getElementById("bookList");
  const completedList = document.getElementById("completedList");

  bookList.innerHTML = "";
  completedList.innerHTML = "";

  document.getElementById("unreadCount").textContent = books.length;
  document.getElementById("readCount").textContent = completedBooks.length;

  const searchTerm = document.getElementById("bookSearch").value.toLowerCase();

  books.forEach(function (book, index) {
    // SEARCH FILTER
    if (
      !book.title.toLowerCase().includes(searchTerm) &&
      !(book.author || "").toLowerCase().includes(searchTerm)
    ) {
      return;
    }

    const card = document.createElement("div");
    card.className = "book-card";

    card.innerHTML = `
      <div class="book-info">
        <h3>${book.title}</h3>
        <p>${book.author || "Author not listed"}</p>
      </div>

      <div class="book-actions">
        <button onclick="markCompleted(${index})">
          Mark as Read
        </button>
        <button onclick="deleteBook(${index})">
          Delete
        </button>
      </div>
    `;

    bookList.appendChild(card);
  });

  completedBooks.forEach(function (book, index) {
    const card = document.createElement("div");
    card.className = "book-card";

    card.innerHTML = `
      <div class="book-info">
        <h3>${book.title}</h3>
        <p>${book.author || "Author not listed"}</p>
      </div>

      <div class="book-actions">
        <button onclick="restoreBook(${index})">
          Move Back
        </button>
        <button onclick="deleteCompleted(${index})">
          Delete
        </button>
      </div>
    `;

    completedList.appendChild(card);
  });

  drawWheel();
}

// MARK AS COMPLETED

function markCompleted(index) {
  const book = books.splice(index, 1)[0];

  completedBooks.push(book);

  saveBooks();
  renderBooks();
}

// DELETE A BOOK

function deleteBook(index) {
  books.splice(index, 1);

  saveBooks();
  renderBooks();
}

// RESTORE A BOOK

function restoreBook(index) {
  const book = completedBooks.splice(index, 1)[0];

  books.push(book);

  saveBooks();
  renderBooks();
}

// DELETE COMPLETED BOOK

function deleteCompleted(index) {
  completedBooks.splice(index, 1);

  saveBooks();
  renderBooks();
}

// BOOK ROULETTE

const canvas = document.getElementById("bookWheel");
const ctx = canvas.getContext("2d");

let currentRotation = 0;
let isSpinning = false;

// DRAW WHEEL

function drawWheel() {
  const center = canvas.width / 2;
  const radius = center - 8;
  const segments = 12;

  // GET COLORS FROM THE SELECTED THEME

  const rootStyles = getComputedStyle(document.documentElement);

  const background = rootStyles.getPropertyValue("--background").trim();
  const text = rootStyles.getPropertyValue("--text").trim();
  const accent = rootStyles.getPropertyValue("--accent").trim();
  const button = rootStyles.getPropertyValue("--button").trim();
  const card = rootStyles.getPropertyValue("--card").trim();
  const cardLight = rootStyles.getPropertyValue("--card-light").trim();

  const wheelColors = [
    background,
    button,
    card,
    accent,
    cardLight,
    button,
    background,
    accent,
    card,
    button,
    cardLight,
    accent,
  ];

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const sliceAngle = (Math.PI * 2) / segments;

  // DRAW WHEEL SEGMENTS

  for (let i = 0; i < segments; i++) {
    const startAngle = i * sliceAngle - Math.PI / 2;
    const endAngle = startAngle + sliceAngle;

    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, radius, startAngle, endAngle);
    ctx.closePath();

    ctx.fillStyle = wheelColors[i % wheelColors.length];
    ctx.fill();

    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // OUTER RING

  ctx.beginPath();
  ctx.arc(center, center, radius, 0, Math.PI * 2);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.stroke();

  // CENTER MEDALLION

  ctx.beginPath();
  ctx.arc(center, center, 55, 0, Math.PI * 2);
  ctx.fillStyle = background;
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  // CENTER STAR

  ctx.fillStyle = accent;
  ctx.font = "42px Georgia";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("✦", center, center);
}

// SPIN THE WHEEL

function spinWheel() {
  if (isSpinning) return;

  const selectedBook = document.getElementById("selectedBook");

  if (books.length === 0) {
    selectedBook.textContent = "Add some books first!";
    return;
  }

  isSpinning = true;

  const selectedIndex = Math.floor(Math.random() * books.length);
  const sliceAngle = (Math.PI * 2) / books.length;

  const targetAngle =
    Math.PI * 2 * 5 + (Math.PI * 2 - (selectedIndex + 0.5) * sliceAngle);

  const duration = 4000;
  const startRotation = currentRotation;
  const finalRotation = startRotation + targetAngle;
  const startTime = performance.now();

  function animate(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);

    const easeOut = 1 - Math.pow(1 - progress, 4);

    currentRotation = startRotation + (finalRotation - startRotation) * easeOut;

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(currentRotation);
    ctx.translate(-canvas.width / 2, -canvas.height / 2);

    drawWheel();

    ctx.restore();

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      currentRotation = currentRotation % (Math.PI * 2);

      selectedBook.innerHTML = `
  <span style="color: #c5a46d; font-size: 14px;">
    YOUR NEXT READ
  </span>
  <h2 style="margin: 12px 0;">
    ${books[selectedIndex].title}
  </h2>
  <p style="color: #a99a87; font-size: 16px;">
    ${books[selectedIndex].author || "Author not listed"}
  </p>
`;
      launchConfetti();
      isSpinning = false;
    }
  }

  requestAnimationFrame(animate);
}
function launchConfetti() {
  const colors = ["#c5a46d", "#e8dfd0", "#f2d7a1", "#ffffff"];

  for (let i = 0; i < 220; i++) {
    const piece = document.createElement("div");
    const size = 5 + Math.random() * 7;

    piece.style.position = "fixed";
    piece.style.width = size + "px";
    piece.style.height = size * 1.6 + "px";
    piece.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];
    piece.style.left = "50%";
    piece.style.top = "45%";
    piece.style.zIndex = "9999";
    piece.style.pointerEvents = "none";
    piece.style.borderRadius = "2px";

    document.body.appendChild(piece);

    const angle = Math.random() * Math.PI * 2;
    const speed = 150 + Math.random() * 450;

    const burstX = Math.cos(angle) * speed;
    const burstY = Math.sin(angle) * speed;

    const drift = (Math.random() - 0.5) * 250;
    const fall = window.innerHeight * 0.75;

    const rotation = 500 + Math.random() * 1200;
    const duration = 4000 + Math.random() * 1500;
    const delay = Math.random() * 250;

    const animation = piece.animate(
      [
        {
          transform: "translate(-50%, -50%) scale(0)",
          opacity: 1,
          offset: 0,
        },
        {
          transform: `translate(${burstX}px, ${burstY}px) rotate(180deg) scale(1)`,
          opacity: 1,
          offset: 0.25,
        },
        {
          transform: `translate(${burstX + drift}px, ${fall}px) rotate(${rotation}deg)`,
          opacity: 0,
          offset: 1,
        },
      ],
      {
        duration,
        delay,
        easing: "ease-out",
      },
    );

    animation.onfinish = () => piece.remove();
  }
}
// CONNECT SPIN BUTTON

spinButton.removeEventListener("click", function () {});
spinButton.onclick = spinWheel;

// DRAW WHEEL ON LOAD

drawWheel();

// LOAD BOOKS WHEN PAGE OPENS

document.getElementById("bookSearch").addEventListener("input", renderBooks);
renderBooks();

// OPEN AND CLOSE CUSTOMIZATION PANEL

const customizeButton = document.getElementById("customizeButton");
const customizePanel = document.getElementById("customizePanel");
const closeCustomize = document.getElementById("closeCustomize");

customizeButton.addEventListener("click", function () {
  customizePanel.style.display = "block";
});

closeCustomize.addEventListener("click", function () {
  customizePanel.style.display = "none";
});
// READING ROOM THEMES

const themes = {
  dark: {
    background: "#171514",
    text: "#e8dfd0",
    accent: "#c5a46d",
    button: "#6d5435",
  },

  blush: {
    background: "#241a1e",
    text: "#f4e4e8",
    accent: "#d9a6b3",
    button: "#805765",
  },

  emerald: {
    background: "#14201b",
    text: "#e2eee6",
    accent: "#9ab89e",
    button: "#365b47",
  },

  lavender: {
    background: "#1e1a27",
    text: "#eee7f7",
    accent: "#b9a2d6",
    button: "#65517f",
  },
};

function applyTheme(theme) {
  document.documentElement.style.setProperty("--background", theme.background);

  document.documentElement.style.setProperty("--text", theme.text);
  document.documentElement.style.setProperty("--accent", theme.accent);
  document.documentElement.style.setProperty("--button", theme.button);

  drawWheel();
}

// Select a preset theme

document.querySelectorAll(".theme-button").forEach(function (button) {
  button.addEventListener("click", function () {
    const selectedTheme = themes[button.dataset.theme];

    applyTheme(selectedTheme);

    document.getElementById("backgroundColor").value = selectedTheme.background;

    document.getElementById("textColor").value = selectedTheme.text;
    document.getElementById("accentColor").value = selectedTheme.accent;
    document.getElementById("buttonColor").value = selectedTheme.button;
  });
});
// CUSTOM COLOR SELECTORS

const backgroundPicker = document.getElementById("backgroundColor");
const textPicker = document.getElementById("textColor");
const accentPicker = document.getElementById("accentColor");
const buttonPicker = document.getElementById("buttonColor");

// Preview custom colors as they are selected

function previewCustomColors() {
  applyTheme({
    background: backgroundPicker.value,
    text: textPicker.value,
    accent: accentPicker.value,
    button: buttonPicker.value,
  });
}

backgroundPicker.addEventListener("input", previewCustomColors);
textPicker.addEventListener("input", previewCustomColors);
accentPicker.addEventListener("input", previewCustomColors);
buttonPicker.addEventListener("input", previewCustomColors);

// SAVE CUSTOM COLORS

document.getElementById("saveTheme").addEventListener("click", function () {
  const customTheme = {
    background: backgroundPicker.value,
    text: textPicker.value,
    accent: accentPicker.value,
    button: buttonPicker.value,
  };

  localStorage.setItem("bookRouletteTheme", JSON.stringify(customTheme));

  alert("Your reading room colors have been saved!");
});
// RESET TO ORIGINAL DARK LUXURY THEME

document.getElementById("resetTheme").addEventListener("click", function () {
  const originalTheme = themes.dark;

  applyTheme(originalTheme);

  backgroundPicker.value = originalTheme.background;
  textPicker.value = originalTheme.text;
  accentPicker.value = originalTheme.accent;
  buttonPicker.value = originalTheme.button;

  localStorage.removeItem("bookRouletteTheme");

  alert("Your original Dark Luxury theme has been restored!");
});

// LOAD SAVED THEME WHEN THE PAGE OPENS

const savedTheme = localStorage.getItem("bookRouletteTheme");

if (savedTheme) {
  const theme = JSON.parse(savedTheme);

  applyTheme(theme);

  backgroundPicker.value = theme.background;
  textPicker.value = theme.text;
  accentPicker.value = theme.accent;
  buttonPicker.value = theme.button;
}
