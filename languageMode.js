// languageMode.js
// This file controls whether the app speaks in English or Hindi

let currentLanguage = "en"; // default: English

// Hindi translations for gestures
const hindiGestures = {
  "Thumbs Up": "शाबाश",
  "Thumbs Down": "गलत",
  "Victory": "जीत",
  "Open Palm": "खुला हाथ",
  "Fist": "मुट्ठी बंद",
  "OK Sign": "ठीक है",
  "One Finger Up": "एक उंगली",
  "Two Fingers Up": "दो उंगलियां",
  "Three Fingers Up": "तीन उंगलियां",
  "Four Fingers Up": "चार उंगलियां",
  "Call Me": "कॉल करो",
  "Rock Sign": "रॉक ऑन",
  "ILY (I Love You)": "मैं तुमसे प्यार करता हूँ",
  "Stop": "रुको",
  "Crossed Fingers": "उम्मीद है",
  "Hang Loose": "आराम करो"
};

// Add a toggle button dynamically
const langBtn = document.createElement("button");
langBtn.id = "langToggle";
langBtn.textContent = "🌐 Switch to Hindi";
langBtn.style.margin = "10px";
langBtn.style.padding = "8px 16px";
langBtn.style.cursor = "pointer";
document.body.prepend(langBtn);

// Toggle language mode
langBtn.onclick = () => {
  currentLanguage = currentLanguage === "en" ? "hi" : "en";
  langBtn.textContent =
    currentLanguage === "en" ? "🌐 Switch to Hindi" : "🌐 Switch to English";
  const msg =
    currentLanguage === "en"
      ? "English mode activated."
      : "हिन्दी मोड सक्रिय किया गया।";
  const utter = new SpeechSynthesisUtterance(msg);
  utter.lang = currentLanguage === "en" ? "en-IN" : "hi-IN";
  speechSynthesis.cancel();
  speechSynthesis.speak(utter);
};

// Function to speak gesture name in the current language
function speakGesture(gesture) {
  let text = gesture;

  if (currentLanguage === "hi") {
    text = hindiGestures[gesture] || gesture;
  }

  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = currentLanguage === "en" ? "en-IN" : "hi-IN";
  utter.rate = 0.9;
  utter.pitch = 1;
  speechSynthesis.cancel();
  speechSynthesis.speak(utter);
}
