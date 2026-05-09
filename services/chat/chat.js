const socket = io();

const form = document.getElementById("form");
const input = document.getElementById("input");
const chat = document.getElementById("chat");
const onlineCount = document.getElementById("online-count");

// pegar username da URL
const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get("username");

// se não tiver nome, volta pro login
if (!username) {
  window.location.href = "index.html";
}

// envia username pro servidor
socket.emit("setUsername", username);

// enviar mensagem
form.addEventListener("submit", (e) => {
  e.preventDefault();

  if (input.value.trim()) {
    socket.emit("chatMessage", {
      username,
      text: input.value,
    });

    input.value = "";
  }
});

// usuário entrou
socket.on("userJoined", (user) => {
  showTempMessage(`${user} entrou no chat`);
});

// usuário saiu
socket.on("userLeft", (user) => {
  showTempMessage(`${user} saiu do chat`);
});

// receber mensagens
socket.on("chatMessage", (data) => {
  const item = document.createElement("li");

  const isSentMessage = data.username === username;

  item.classList.add(isSentMessage ? "sent" : "received");

  const strong = document.createElement("strong");
  strong.textContent = `${data.username}: `;

  item.appendChild(strong);
  item.append(data.text);

  chat.appendChild(item);

  scrollToBottom();
});

// digitando
let typingTimeout;

input.addEventListener("input", () => {
  socket.emit("typing", input.value.length > 0);
});

socket.on("typing", ({ username: user, isTyping }) => {
  let typingElement = document.getElementById(`typing-${user}`);

  if (isTyping) {
    if (!typingElement) {
      typingElement = document.createElement("li");

      typingElement.id = `typing-${user}`;

      typingElement.textContent = `${user} está digitando...`;

      typingElement.style.fontStyle = "italic";
      typingElement.style.opacity = "0.7";

      chat.appendChild(typingElement);

      scrollToBottom();
    }

    clearTimeout(typingTimeout);

    typingTimeout = setTimeout(() => {
      if (typingElement) {
        typingElement.remove();
      }
    }, 3000);
  } else {
    if (typingElement) {
      typingElement.remove();
    }
  }
});

// mensagens temporárias
function showTempMessage(text, duration = 3000) {
  const item = document.createElement("li");

  item.textContent = text;

  item.style.fontStyle = "italic";
  item.style.opacity = "0.7";
  item.style.textAlign = "center";

  chat.appendChild(item);

  scrollToBottom();

  setTimeout(() => {
    item.remove();
  }, duration);
}

// scroll automático
function scrollToBottom() {
  chat.scrollTop = chat.scrollHeight;
}

socket.on("onlineUsers", (count) => {
  onlineCount.textContent = `${count} online`;
});