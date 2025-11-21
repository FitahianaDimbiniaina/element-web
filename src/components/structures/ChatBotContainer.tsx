import React, { useState, useRef, useEffect } from "react";

interface ChatbotContainerProps {
  isOpen: boolean;
  selectedModel: "elektra" | "aurelia";
  onClose: () => void;
  onToggle: () => void;
  onModelChange: (model: "elektra" | "aurelia") => void;
}

interface ChatMessage {
  from: "user" | "bot";
  text: string;
}

type Edge =
  | "top"
  | "right"
  | "bottom"
  | "left"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | null;

const ChatbotContainer: React.FC<ChatbotContainerProps> = ({
  isOpen,
  selectedModel,
  onClose,
  onToggle,
  onModelChange,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [size, setSize] = useState({ width: 350, height: 450 });
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [hoverEdge, setHoverEdge] = useState<Edge>(null);
  const [modelMenuOpen, setModelMenuOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Drag / resize refs
  const resizingRef = useRef(false);
  const startPos = useRef({ x: 0, y: 0 });
  const startSize = useRef({ width: 0, height: 0 });
  const startPosition = useRef({ top: 0, left: 0 });
  const activeEdge = useRef<Edge>(null);

  const draggingRef = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const dragPositionStart = useRef({ top: 0, left: 0 });

  useEffect(() => {
    const chatButton = document.getElementById("floating-chat-btn");
    if (chatButton) {
      setPosition({
        top: window.innerHeight - size.height - 84,
        left: window.innerWidth - size.width - 84,
      });
    }
  }, [isOpen, size.height, size.width]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (resizingRef.current && activeEdge.current) {
        const dx = e.clientX - startPos.current.x;
        const dy = e.clientY - startPos.current.y;

        let newWidth = startSize.current.width;
        let newHeight = startSize.current.height;
        let newTop = startPosition.current.top;
        let newLeft = startPosition.current.left;

        switch (activeEdge.current) {
          case "right":
            newWidth = Math.max(250, startSize.current.width + dx);
            break;
          case "bottom":
            newHeight = Math.max(300, startSize.current.height + dy);
            break;
          case "bottom-right":
            newWidth = Math.max(250, startSize.current.width + dx);
            newHeight = Math.max(300, startSize.current.height + dy);
            break;
          case "left":
            newWidth = Math.max(250, startSize.current.width - dx);
            newLeft = startPosition.current.left + dx;
            break;
          case "top":
            newHeight = Math.max(300, startSize.current.height - dy);
            newTop = startPosition.current.top + dy;
            break;
          case "top-left":
            newWidth = Math.max(250, startSize.current.width - dx);
            newHeight = Math.max(300, startSize.current.height - dy);
            newTop = startPosition.current.top + dy;
            newLeft = startPosition.current.left + dx;
            break;
          case "top-right":
            newWidth = Math.max(250, startSize.current.width + dx);
            newHeight = Math.max(300, startSize.current.height - dy);
            newTop = startPosition.current.top + dy;
            break;
          case "bottom-left":
            newWidth = Math.max(250, startSize.current.width - dx);
            newHeight = Math.max(300, startSize.current.height + dy);
            newLeft = startPosition.current.left + dx;
            break;
        }

        setSize({ width: newWidth, height: newHeight });
        setPosition({ top: newTop, left: newLeft });
      }

      if (draggingRef.current) {
        const dx = e.clientX - dragStart.current.x;
        const dy = e.clientY - dragStart.current.y;

        setPosition({
          top: Math.max(0, dragPositionStart.current.top + dy),
          left: Math.max(0, dragPositionStart.current.left + dx),
        });
      }
    };

    const handleMouseUp = () => {
      resizingRef.current = false;
      activeEdge.current = null;
      draggingRef.current = false;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  const detectEdge = (e: React.MouseEvent) => {
    if (!containerRef.current) return null;
    const rect = containerRef.current.getBoundingClientRect();
    const offset = 10;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (x < offset && y < offset) return "top-left";
    if (x > rect.width - offset && y < offset) return "top-right";
    if (x < offset && y > rect.height - offset) return "bottom-left";
    if (x > rect.width - offset && y > rect.height - offset) return "bottom-right";
    if (x < offset) return "left";
    if (x > rect.width - offset) return "right";
    if (y < offset) return "top";
    if (y > rect.height - offset) return "bottom";
    return null;
  };

  const handleMouseMoveEdge = (e: React.MouseEvent) => setHoverEdge(detectEdge(e));
  const handleMouseDownEdge = (e: React.MouseEvent) => {
    const edge = detectEdge(e);
    if (!edge) return;
    resizingRef.current = true;
    activeEdge.current = edge;
    startPos.current = { x: e.clientX, y: e.clientY };
    startSize.current = { ...size };
    startPosition.current = { ...position };
    e.preventDefault();
  };

  const handleDragStart = (e: React.MouseEvent) => {
    if (hoverEdge) return;
    if (!(e.target as HTMLElement).closest(".chat-header")) return;
    draggingRef.current = true;
    dragStart.current = { x: e.clientX, y: e.clientY };
    dragPositionStart.current = { ...position };
    e.preventDefault();
  };

  const getCursor = (edge: Edge) => {
    switch (edge) {
      case "top":
      case "bottom":
        return "ns-resize";
      case "left":
      case "right":
        return "ew-resize";
      case "top-left":
      case "bottom-right":
        return "nwse-resize";
      case "top-right":
      case "bottom-left":
        return "nesw-resize";
      default:
        return "default";
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMessage: ChatMessage = { from: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3000/mcp/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agent: selectedModel, message: input }),
      });
      const data = await res.json();
      const botMessage: ChatMessage = { from: "bot", text: data.reply };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      setMessages((prev) => [...prev, { from: "bot", text: "Error contacting server" }]);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        top: position.top,
        left: position.left,
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        cursor: hoverEdge ? getCursor(hoverEdge) : "default",
      }}
    >
      {isOpen && (
        <div
          ref={containerRef}
          style={{
            width: size.width,
            height: size.height,
            backgroundColor: "#fff",
            borderRadius: 12,
            boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            position: "relative",
          }}
          onMouseMove={handleMouseMoveEdge}
          onMouseLeave={() => setHoverEdge(null)}
          onMouseDown={handleMouseDownEdge}
        >
          {/* HEADER */}
          <div
            className="chat-header"
            onMouseDown={handleDragStart}
            style={{
              padding: "12px 16px",
              backgroundColor: selectedModel === "aurelia" ? "#28c398" : "#FFD700",
              color: "#fff",
              fontWeight: 600,
              fontSize: 16,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              boxShadow: "inset 0 -1px 0 rgba(255,255,255,0.2)",
              cursor: hoverEdge ? getCursor(hoverEdge) : "grab",
              position: "relative",
            }}
          >
            {/* Model button */}
            <button
              onClick={() => setModelMenuOpen(!modelMenuOpen)}
              style={{
                background: "transparent",
                border: "none",
                color: "#fff",
                cursor: "pointer",
                fontSize: 16,
                marginRight: 8,
              }}
            >
              ⚙ {selectedModel}
            </button>

            {/* Dropdown */}
            {modelMenuOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "100%",
                  left: 12,
                  background: "#fff",
                  color: "#000",
                  borderRadius: 8,
                  boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                  overflow: "hidden",
                  zIndex: 100,
                }}
              >
                {["elektra", "aurelia"].map((model) => (
                  <div
                    key={model}
                    onClick={() => {
                      onModelChange(model as "elektra" | "aurelia");
                      setModelMenuOpen(false);
                    }}
                    style={{
                      padding: "8px 12px",
                      cursor: "pointer",
                      background: selectedModel === model ? "#f0f0f0" : "#fff",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {model}
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={onClose}
              style={{
                background: "transparent",
                border: "none",
                color: "#fff",
                fontSize: 18,
                cursor: "pointer",
                marginLeft: "auto",
              }}
            >
              ✖
            </button>
          </div>

          {/* CHAT BODY */}
          <div
            style={{
              flex: 1,
              padding: 16,
              overflowY: "auto",
              backgroundColor: "#f6f6f6",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {messages.length === 0 && (
              <div
                style={{
                  alignSelf: "flex-start",
                  backgroundColor: "#e0f7fa",
                  color: "#00796b",
                  padding: "8px 12px",
                  borderRadius: 16,
                  maxWidth: "80%",
                  fontSize: 14,
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                }}
              >
                Welcome! Click ⚙ to chose model and start chatting.
              </div>
            )}

            {messages.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: msg.from === "user" ? "flex-end" : "flex-start",
                  backgroundColor: msg.from === "user" ? "#FFD700" : "#e0f7fa",
                  color: msg.from === "user" ? "#000" : "#00796b",
                  padding: "8px 12px",
                  borderRadius: 16,
                  maxWidth: "80%",
                  fontSize: 14,
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                }}
              >
                {msg.text}
              </div>
            ))}
          </div>

          {/* FOOTER */}
          <div
            style={{
              padding: 12,
              borderTop: "1px solid #e0e0e0",
              display: "flex",
              gap: 8,
            }}
          >
            <input
              type="text"
              placeholder="Type a message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{
                flex: 1,
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid #ccc",
                fontSize: 14,
                outline: "none",
              }}
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              style={{
                padding: "10px 16px",
                borderRadius: 12,
                border: "none",
                backgroundColor:
                  selectedModel === "aurelia" ? "#28c398" : "#FFD700",
                color: "#fff",
                cursor: "pointer",
                fontWeight: 600,
              }}
              disabled={loading}
            >
              Send
            </button>
          </div>
        </div>
      )}

      {/* FLOATING CHAT BUTTON */}
      <button
        id="floating-chat-btn"
        onClick={onToggle}
        style={{
          position: "fixed",
          bottom: 20,
          right: 20,
          width: 64,
          height: 64,
          borderRadius: "50%",
          backgroundColor: "transparent",
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
        }}
      >
        <img
          src="https://www.svgrepo.com/show/528135/chat-round-dots.svg"
          alt="chat"
          style={{ width: 32, height: 32 }}
        />
      </button>
    </div>
  );
};

export default ChatbotContainer;
