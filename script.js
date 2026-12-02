const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
let originText = document.querySelector("#origin-text p").innerHTML;
const resetButton = document.querySelector("#reset");
const themeToggle = document.querySelector("#theme-toggle");
const theTimer = document.querySelector(".timer");
const errorCount = document.querySelector("#error-count");
const wpm = document.querySelector("#wpm");
const scoreList = document.querySelector("#top-scores"); // The ordered list in index.html.
const noScores = document.querySelector("#no-scores");
const scoreKey = "typingTopTimes";
let topTimes = [];

try {
  const savedTimes = JSON.parse(localStorage.getItem(scoreKey));
  if (Array.isArray(savedTimes)) {
    topTimes = savedTimes.filter(time => Number.isFinite(time) && time >= 0)
      .sort((a, b) => a - b).slice(0, 3);
  }
} catch (error) {
  console.warn("Could not load saved typing times.", error);
}

function displayScores() {
  // Clear the old list items before rebuilding the rankings.
  scoreList.textContent = "";
  noScores.hidden = topTimes.length > 0;
  for (const time of topTimes) {
    // Create one <li> for this score in memory.
    const item = document.createElement("li");
    // Convert milliseconds to seconds and give the item its visible text.
    item.textContent = `${(time / 1000).toFixed(2)} seconds`;
    // Insert the item into the <ol>. The browser numbers it automatically.
    scoreList.appendChild(item);
  }
}

function saveScore(elapsedMs) {
  topTimes.push(elapsedMs);
  topTimes.sort((a, b) => a - b);
  topTimes = topTimes.slice(0, 3);
  try {
    localStorage.setItem(scoreKey, JSON.stringify(topTimes));
  } catch (error) {
    console.warn("Could not save typing times.", error);
  }
  displayScores(); // Rebuild the list after saving a completed attempt.
}

displayScores(); // Build the list from saved scores when the page loads.

let originTextArray = ["The quick brown fox jumps over the lazy dog.", "Pack my box with five dozen liquor jugs.", "How vexingly quick daft zebras jump!", "Bright vixens jump; dozy fowl quack.", "Sphinx of black quartz, judge my vow."];
// Add leading zero to numbers 9 or below (purely for aesthetics):
function leadingZero(time) {
  if (time <= 9) {
    time = "0" + time;
  }
  return time;
}

// Run a standard minute/second/hundredths timer:
let timerInterval = null;
let startTime = null;
let timerRunning = false;
function runTimer(elapsedMs = performance.now() - startTime) {
  const timeElapsed = elapsedMs / 1000;
  const wordsTyped = testArea.value.length / 5;
  const minutesElapsed = timeElapsed / 60;
  wpm.textContent = minutesElapsed > 0 ? Math.round(wordsTyped / minutesElapsed) : 0;

  theTimer.innerHTML = leadingZero(Math.floor(timeElapsed / 60)) + ":" + leadingZero(Math.floor(timeElapsed % 60)) + ":" + leadingZero(Math.floor((timeElapsed * 100) % 100));
}

// Match the text entered with the provided text on the page:
let errors = 0; // Initialize error count
function spellCheck() {
  let textEntered = testArea.value;
  let originTextMatch = originText.substring(0, textEntered.length);

  if (textEntered == originText) {
    testWrapper.style.borderColor = "green";
    testArea.dataset.feedback = "complete";
    if (timerRunning) {
      const elapsedMs = performance.now() - startTime;
      clearInterval(timerInterval);
      timerRunning = false;
      runTimer(elapsedMs);
      saveScore(elapsedMs);
    }
  } else {
    if (textEntered == originTextMatch) {
      testWrapper.style.borderColor = "blue";
      testArea.dataset.feedback = "matching";
    } else {
      testWrapper.style.borderColor = "red";
      testArea.dataset.feedback = "mistake";
    }
  }
}
// Track errors:
function trackErrors() {
  let textEntered = testArea.value;
  let originTextMatch = originText.substring(0, textEntered.length);

  for (let i = 0; i < textEntered.length; i++) {
    if (textEntered[i] !== originText[i]) {
      errors++;
    }
  }

  errorCount.innerHTML = errors;
}


// Start the timer:
function startTimer() {
  if (!timerRunning) {
    timerInterval = setInterval(runTimer, 10);
    startTime = performance.now(); // Set start time when typing begins
    timerRunning = true;
  }
}


// Reset everything:
function resetEverything() {
  testArea.value = "";
  theTimer.innerHTML = "00:00:00";
  wpm.textContent = 0;
  timerRunning = false;
  clearInterval(timerInterval);
  timerInterval = null;
  startTime = null; // Reset start time
  // Reset border color to default (optional)
  testWrapper.style.borderColor = "grey";
  delete testArea.dataset.feedback; // Let the active theme supply the default background.
  //Pick a new random text from the originText array
    const randomIndex = Math.floor(Math.random() * originTextArray.length);
    const randomText = originTextArray[randomIndex];
    document.querySelector("#origin-text p").innerHTML = randomText;
    originText = randomText; // Update the originText variable with the new text

    errorCount.innerHTML = 0; // Reset error count
}

// Event listeners for keyboard input and the reset button:
testArea.addEventListener("input", function() {
  if (timerInterval === null && testArea.value.length > 0) {
    startTimer();
  }
    spellCheck();
    trackErrors();
});
resetButton.addEventListener("click", () => resetEverything());

themeToggle.addEventListener("click", () => {
  // Adding or removing this class switches the colors defined in style.css.
  const darkModeOn = document.body.classList.toggle("dark-mode");

  // toggle() returns true when the class is present. Share that state with assistive technology.
  themeToggle.setAttribute("aria-pressed", String(darkModeOn));
});
