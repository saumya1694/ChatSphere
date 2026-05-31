document.addEventListener("DOMContentLoaded", () => {
  // Retrieve user session info
  const username = sessionStorage.getItem("username");
  const room = sessionStorage.getItem("room");

  // Redirect if session not found
  if (!username || !room) {
    window.location.href = "index.html";
    return;
  }

  // Set header room title
  document.getElementById("current-room-name").textContent = `#${room}`;

  // State cache
  let messageCount = 0;
  let isTyping = false;
  let typingTimeout = null;

  // DOM Elements
  const messagesContainer = document.getElementById("messages-container");
  const messageInput = document.getElementById("message-input");
  const sendBtn = document.getElementById("send-btn");
  const charCounter = document.getElementById("char-counter");
  const emojiBtn = document.getElementById("emoji-btn");
  const emojiPicker = document.getElementById("emoji-picker");
  const typingIndicator = document.getElementById("typing-indicator");
  const typingText = document.getElementById("typing-text");
  
  const roomsList = document.getElementById("rooms-list");
  const usersList = document.getElementById("users-list");
  const rightUserList = document.getElementById("right-user-list");
  const headerUserCount = document.getElementById("header-user-count");
  const roomMsgCount = document.getElementById("room-msg-count");
  
  const leaveRoomBtn = document.getElementById("leave-room-btn");
  const menuBtn = document.getElementById("menu-btn");
  const closeSidebarBtn = document.getElementById("close-sidebar-btn");
  const leftSidebar = document.getElementById("left-sidebar");
  const toastContainer = document.getElementById("toast-container");

  // Initialize Socket.io (Relative connection, NO localhost)
  const socket = io();

  // Join Chat Room
  socket.emit("join-room", { username, room });

  // ----------------------------------------------------
  // SOCKET LISTENERS
  // ----------------------------------------------------

  // Receive message
  socket.on("receive-message", (data) => {
    renderMessage(data);
    messageCount++;
    if (roomMsgCount) roomMsgCount.textContent = messageCount;
  });

  // User Joined
  socket.on("user-joined", (data) => {
    renderSystemMessage(data.message);
    showToast(data.message, "success");
  });

  // User Left
  socket.on("user-left", (data) => {
    renderSystemMessage(data.message);
    showToast(data.message, "danger");
  });

  // Update Online User Directory
  socket.on("room-users", ({ users }) => {
    updateOnlineUsers(users);
  });

  // Display typing notification
  socket.on("typing", (data) => {
    typingText.textContent = `${data.username} is typing`;
    typingIndicator.style.display = "flex";
  });

  // Hide typing notification
  socket.on("stop-typing", () => {
    typingIndicator.style.display = "none";
  });

  // Update Rooms List in sidebar
  socket.on("active-rooms", (activeRooms) => {
    updateRoomsSidebar(activeRooms);
  });

  // ----------------------------------------------------
  // EVENT HANDLERS & LOGIC
  // ----------------------------------------------------

  // Send message on click
  sendBtn.addEventListener("click", sendMessage);

  // Send message on Enter key (without Shift)
  messageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  // Auto-resize message textarea and handle typing events
  messageInput.addEventListener("input", () => {
    // Auto-resize
    messageInput.style.height = "auto";
    messageInput.style.height = messageInput.scrollHeight + "px";

    // Character counter
    const length = messageInput.value.length;
    charCounter.textContent = `${length} / 500`;

    // Handle typing events
    if (!isTyping) {
      isTyping = true;
      socket.emit("typing");
    }

    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
      isTyping = false;
      socket.emit("stop-typing");
    }, 1500);
  });

  // Toggle Emoji Picker
  emojiBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    emojiPicker.style.display = emojiPicker.style.display === "none" ? "block" : "none";
  });

  // Close emoji picker when clicking outside
  document.addEventListener("click", () => {
    emojiPicker.style.display = "none";
  });

  // Select emoji
  emojiPicker.addEventListener("click", (e) => {
    e.stopPropagation(); // Avoid closing picker
    if (e.target.classList.contains("emoji-item")) {
      const emoji = e.target.textContent;
      const startPos = messageInput.selectionStart;
      const endPos = messageInput.selectionEnd;
      
      // Append emoji at cursor position
      messageInput.value = 
        messageInput.value.substring(0, startPos) + 
        emoji + 
        messageInput.value.substring(endPos, messageInput.value.length);
      
      messageInput.focus();
      // Move cursor right after the emoji
      const newCursorPos = startPos + emoji.length;
      messageInput.setSelectionRange(newCursorPos, newCursorPos);

      // Trigger input event to update char counter & sizing
      messageInput.dispatchEvent(new Event("input"));
    }
  });

  // Mobile navigation sidebar toggles
  menuBtn.addEventListener("click", () => {
    leftSidebar.classList.add("active");
  });

  closeSidebarBtn.addEventListener("click", () => {
    leftSidebar.classList.remove("active");
  });

  // Leave Chat Room
  leaveRoomBtn.addEventListener("click", leaveRoom);

  // ----------------------------------------------------
  // FUNCTIONS & UTILITIES
  // ----------------------------------------------------

  function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;

    if (message.length > 500) {
      showToast("Message exceeds 500 character limit", "danger");
      return;
    }

    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    // Emit message to server
    socket.emit("send-message", {
      username,
      message,
      room,
      timestamp
    });

    // Reset input
    messageInput.value = "";
    messageInput.style.height = "auto";
    charCounter.textContent = "0 / 500";

    // Stop typing notification
    isTyping = false;
    socket.emit("stop-typing");
  }

  // Render chat bubble in container
  function renderMessage(data) {
    const isSelf = data.username === username;
    const wrapper = document.createElement("div");
    wrapper.className = `message-wrapper ${isSelf ? "self" : "other"}`;

    const avatarClass = getAvatarClass(data.username);
    
    wrapper.innerHTML = `
      <div class="avatar-circle ${avatarClass}" title="${escapeHTML(data.username)}">
        ${escapeHTML(data.avatar)}
      </div>
      <div class="message-content">
        <div class="message-meta">
          <span class="sender-name">${isSelf ? "You" : escapeHTML(data.username)}</span>
          <span class="message-time">${escapeHTML(data.timestamp)}</span>
        </div>
        <div class="message-bubble">
          ${escapeHTML(data.message).replace(/\n/g, "<br>")}
        </div>
      </div>
    `;

    messagesContainer.appendChild(wrapper);
    scrollToBottom();
  }

  // Render joined/left system messages
  function renderSystemMessage(msg) {
    const sysDiv = document.createElement("div");
    sysDiv.className = "system-msg animate-fade-in";
    sysDiv.innerHTML = `<span>${escapeHTML(msg)}</span>`;
    
    messagesContainer.appendChild(sysDiv);
    scrollToBottom();
  }

  // Update online user arrays in sidebars
  function updateOnlineUsers(users) {
    // Update Header Count
    headerUserCount.textContent = `👥 ${users.length} online`;

    // Reset and Render Left Sidebar online list
    usersList.innerHTML = "";
    rightUserList.innerHTML = "";

    users.forEach(user => {
      const avatarClass = getAvatarClass(user.username);
      const isMe = user.username === username;

      // Left sidebar item
      const userDiv = document.createElement("div");
      userDiv.className = "user-item";
      userDiv.innerHTML = `
        <div class="avatar-circle ${avatarClass}">${escapeHTML(user.avatar)}</div>
        <div class="user-info">
          <span class="user-name">${escapeHTML(user.username)} ${isMe ? "(You)" : ""}</span>
          <div class="dot-indicator"></div>
        </div>
      `;
      usersList.appendChild(userDiv);

      // Right sidebar item
      const rightUserDiv = document.createElement("div");
      rightUserDiv.className = "panel-user-item";
      rightUserDiv.innerHTML = `
        <div class="avatar-circle ${avatarClass}">${escapeHTML(user.avatar)}</div>
        <span class="panel-user-name">${escapeHTML(user.username)} ${isMe ? "(You)" : ""}</span>
      `;
      rightUserList.appendChild(rightUserDiv);
    });
  }

  // Update the Active Rooms directory in the left sidebar
  function updateRoomsSidebar(activeRooms) {
    if (!roomsList) return;

    roomsList.innerHTML = "";

    // If the active room is not in the array, ensure we render it
    const hasCurrentRoom = activeRooms.some(r => r.room === room);
    const roomsToRender = [...activeRooms];
    if (!hasCurrentRoom) {
      roomsToRender.push({ room, count: 1 });
    }

    roomsToRender.forEach(item => {
      const isActive = item.room === room;
      const roomDiv = document.createElement("div");
      roomDiv.className = `room-item ${isActive ? "active" : ""}`;
      roomDiv.innerHTML = `
        <span class="room-item-name"># ${escapeHTML(item.room)}</span>
        <span class="badge-users">${item.count}</span>
      `;

      // Click to transition room
      if (!isActive) {
        roomDiv.addEventListener("click", () => {
          sessionStorage.setItem("room", item.room);
          window.location.reload();
        });
      }

      roomsList.appendChild(roomDiv);
    });
  }

  // Auto-scroll messages view smoothly
  function scrollToBottom() {
    messagesContainer.scrollTo({
      top: messagesContainer.scrollHeight,
      behavior: "smooth"
    });
  }

  // Toast notifier
  function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(50px)";
      setTimeout(() => {
        if (toastContainer.contains(toast)) {
          toastContainer.removeChild(toast);
        }
      }, 300);
    }, 3500);
  }

  // Clear Session cache and go home
  function leaveRoom() {
    sessionStorage.clear();
    window.location.href = "index.html";
  }

  // Deterministically select avatar color class
  function getAvatarClass(name) {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % 6;
    return `avatar-g${index}`;
  }

  // Escape HTML utility to prevent XSS injection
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
