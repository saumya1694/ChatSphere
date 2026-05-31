document.addEventListener("DOMContentLoaded", () => {
  const joinForm = document.getElementById("join-form");
  const usernameInput = document.getElementById("username");
  const roomInput = document.getElementById("room");
  const quickJoinButtons = document.querySelectorAll(".btn-quick-join");
  const activeRoomsList = document.getElementById("active-rooms-list");
  const alertBox = document.getElementById("alert-box");

  // Check if session data already exists, if so redirect directly
  const savedUsername = sessionStorage.getItem("username");
  const savedRoom = sessionStorage.getItem("room");
  if (savedUsername && savedRoom) {
    window.location.href = "chat.html";
    return;
  }

  // Load and refresh active rooms
  fetchActiveRooms();
  setInterval(fetchActiveRooms, 5000);

  // Quick Join Buttons
  quickJoinButtons.forEach(button => {
    button.addEventListener("click", () => {
      const roomName = button.getAttribute("data-room");
      roomInput.value = roomName;
      usernameInput.focus();
    });
  });

  // Handle Form Submission
  joinForm.addEventListener("submit", (e) => {
    e.preventDefault();
    hideAlert();

    const username = usernameInput.value.trim();
    const room = roomInput.value.trim();

    // Validations
    if (username.length < 3 || username.length > 20) {
      showAlert("Username must be between 3 and 20 characters");
      return;
    }

    if (room.length < 2 || room.length > 30) {
      showAlert("Room name must be between 2 and 30 characters");
      return;
    }

    // Save user details to sessionStorage
    const avatar = username.charAt(0).toUpperCase();
    sessionStorage.setItem("username", username);
    sessionStorage.setItem("room", room);
    sessionStorage.setItem("avatar", avatar);

    // Redirect to chat workspace
    window.location.href = "chat.html";
  });

  // Fetch active rooms from REST endpoint
  async function fetchActiveRooms() {
    try {
      const response = await fetch("/api/rooms");
      if (!response.ok) throw new Error("Could not fetch active rooms");
      
      const rooms = await response.json();
      renderActiveRooms(rooms);
    } catch (err) {
      console.error("Error loading active rooms:", err.message);
    }
  }

  // Render active rooms list in UI
  function renderActiveRooms(rooms) {
    if (!activeRoomsList) return;

    if (!rooms || rooms.length === 0) {
      activeRoomsList.innerHTML = `
        <div class="no-rooms-msg">No active rooms right now. Create one above!</div>
      `;
      return;
    }

    activeRoomsList.innerHTML = "";
    rooms.forEach(item => {
      const roomDiv = document.createElement("div");
      roomDiv.className = "active-room-item animate-fade-in";
      roomDiv.innerHTML = `
        <span class="active-room-name">#${escapeHTML(item.room)}</span>
        <span class="badge-users pulse">
          👥 <span>${item.count}</span> online
        </span>
      `;

      // Set click listener to select this room
      roomDiv.addEventListener("click", () => {
        roomInput.value = item.room;
        usernameInput.focus();
      });

      activeRoomsList.appendChild(roomDiv);
    });
  }

  // Alert management helpers
  function showAlert(message) {
    alertBox.textContent = message;
    alertBox.style.display = "block";
  }

  function hideAlert() {
    alertBox.style.display = "none";
    alertBox.textContent = "";
  }

  // XSS prevention escape helper
  function escapeHTML(str) {
    if (!str) return "";
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
});
