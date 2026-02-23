
// ===== Voice to Text =====
const micBtn = document.getElementById("micBtn");
const voiceText = document.getElementById("voiceText");
let recognition;
let listening = false;

if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SR();
  recognition.lang = "en-IN";
  recognition.continuous = true;
  recognition.interimResults = true;

  recognition.onresult = (event) => {
    let text = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      text += event.results[i][0].transcript;
    }
    voiceText.value = text;
  };

  recognition.onend = () => {
    listening = false;
    micBtn.textContent = "🎙 Start Mic";
  };

  micBtn.onclick = () => {
    if (!listening) {
      recognition.start();
      micBtn.textContent = "🛑 Stop Mic";
      listening = true;
    } else {
      recognition.stop();
      micBtn.textContent = "🎙 Start Mic";
      listening = false;
    }
  };
} else {
  micBtn.disabled = true;
  micBtn.textContent = "❌ Not supported";
}

// ===== Text to Speech =====
const speakBtn = document.getElementById("speakBtn");
const textInput = document.getElementById("textInput");
speakBtn.onclick = () => {
  const text = textInput.value.trim();
  if (text) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    speechSynthesis.speak(utterance);
  }
};

// ===== Hand Gesture Detection =====
const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const startCameraBtn = document.getElementById("startCamera");
const gestureLabel = document.getElementById("gestureLabel");

let cameraActive = false;
let lastGesture = "";
let lastSpeakTime = 0;

startCameraBtn.onclick = () => {
  if (!cameraActive) {
    startCamera();
    startCameraBtn.textContent = "🛑 Stop Camera";
    cameraActive = true;
  } else {
    stopCamera();
    startCameraBtn.textContent = "🎥 Start Camera";
    cameraActive = false;
  }
};

let hands, camera;
function startCamera() {
  hands = new Hands({
    locateFile: (file) =>
      `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
  });

  hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.7,
    minTrackingConfidence: 0.7,
  });

  hands.onResults(onResults);

  camera = new Camera(video, {
    onFrame: async () => {
      await hands.send({ image: video });
    },
    width: 640,
    height: 480,
  });

  camera.start();
}

function stopCamera() {
  const stream = video.srcObject;
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
    video.srcObject = null;
  }
}

function onResults(results) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    const lm = results.multiHandLandmarks[0];
    drawConnectors(ctx, lm, HAND_CONNECTIONS, { color: "#00FF00", lineWidth: 3 });
    drawLandmarks(ctx, lm, { color: "#FF0000", lineWidth: 2 });

    const gesture = detectGesture(lm);
    gestureLabel.textContent = `Detected: ${gesture}`;

    // Speak only if gesture changed or after 2.5s
    const now = Date.now();
    if (gesture !== "Unknown" && (gesture !== lastGesture || now - lastSpeakTime > 2500)) {
      const utter = new SpeechSynthesisUtterance(gesture);
      speechSynthesis.cancel();
      speechSynthesis.speak(utter);
      lastGesture = gesture;
      lastSpeakTime = now;
    }
  } else {
    gestureLabel.textContent = "No hand detected";
  }
}

function detectGesture(lm) {
  const thumb = lm[4];
  const index = lm[8];
  const middle = lm[12];
  const ring = lm[16];
  const pinky = lm[20];
  const wrist = lm[0];

  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  // 1. OK Sign
  if (dist(thumb, index) < 0.05 && middle.y > index.y)
    return "OK Sign";

  // 2. Open Palm
  if (
    index.y < lm[6].y &&
    middle.y < lm[10].y &&
    ring.y < lm[14].y &&
    pinky.y < lm[18].y &&
    dist(index, wrist) > 0.2
  )
    return "Open Palm";

  // 3. Fist (All fingers folded close to wrist)
  const foldedCount = [index, middle, ring, pinky].filter(
    (tip, i) => tip.y > lm[[6, 10, 14, 18][i]].y
  ).length;
  if (foldedCount === 4 && dist(thumb, index) > 0.1)
    return "Fist";

  // 4. Thumbs Up (Thumb above all, vertical)
  if (
    thumb.y < index.y &&
    thumb.y < middle.y &&
    thumb.y < ring.y &&
    thumb.y < pinky.y &&
    Math.abs(thumb.x - wrist.x) < 0.2
  )
    return "Thumbs Up";

  // 5. Thumbs Down (Thumb below all, vertical)
  if (
    thumb.y > index.y &&
    thumb.y > middle.y &&
    thumb.y > ring.y &&
    thumb.y > pinky.y &&
    Math.abs(thumb.x - wrist.x) < 0.2
  )
    return "Thumbs Down";

  // 6. Victory (Peace)
  const vDist = dist(index, middle);
  if (
    vDist > 0.08 &&
    index.y < lm[6].y &&
    middle.y < lm[10].y &&
    ring.y > lm[14].y &&
    pinky.y > lm[18].y
  )
    return "Victory ✌️";

  // 7. One Finger (Index up only)
  if (
    index.y < lm[6].y &&
    middle.y > lm[10].y &&
    ring.y > lm[14].y &&
    pinky.y > lm[18].y
  )
    return "One Finger Up ☝️";

  // 8. Call Me (Thumb + Pinky extended)
  if (
    thumb.y < lm[2].y &&
    pinky.y < lm[18].y &&
    index.y > lm[6].y &&
    middle.y > lm[10].y
  )
    return "Call Me 🤙";

  // 9. Stop (Palm facing front)
  if (
    index.y < lm[6].y &&
    middle.y < lm[10].y &&
    ring.y < lm[14].y &&
    pinky.y < lm[18].y &&
    lm[9].z < wrist.z
  )
    return "Stop ✋";

  // 10. Crossed Fingers (Index + Middle very close)
  if (dist(index, middle) < 0.02 && index.y < lm[6].y)
    return "Crossed Fingers 🤞";

  return "Unknown";
} 