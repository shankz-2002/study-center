import { useEffect, useRef, useState } from "react";

import {
  Box,
  Fab,
  Paper,
  Typography,
  IconButton,
  TextField,
  CircularProgress,
  Avatar,
  Zoom,
  Fade,
  alpha,
} from "@mui/material";

import SmartToyIcon from "@mui/icons-material/SmartToy";
import CloseIcon from "@mui/icons-material/Close";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import { keyframes } from "@mui/system";
import { learningAssistant } from "../../services/learningAssistant";

interface LearningAssistantProps {
  topicId: string;
  levelId?: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const createMessage = (
  role: ChatMessage["role"],
  content: string,
): ChatMessage => ({
  id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
  role,
  content,
});

// Subtle pulsing glow behind the FAB
const pulseGlow = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.55), 0 8px 24px rgba(99, 102, 241, 0.35); }
  50%      { box-shadow: 0 0 0 12px rgba(99, 102, 241, 0), 0 8px 24px rgba(99, 102, 241, 0.35); }
`;

// Bouncing dots for the typing indicator
const bounce = keyframes`
  0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
  40%           { transform: translateY(-5px); opacity: 1; }
`;

// Message entrance
const slideIn = keyframes`
  from { opacity: 0; transform: translateY(8px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0)   scale(1); }
`;

const GRADIENT =
  "linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #EC4899 100%)";

const ChatBubble = ({ message }: { message: ChatMessage }) => {
  const isUser = message.role === "user";

  return (
    <Box
      sx={{
        display: "flex",
        gap: 1,
        alignSelf: isUser ? "flex-end" : "flex-start",
        maxWidth: "88%",
        flexDirection: isUser ? "row-reverse" : "row",
        animation: `${slideIn} 0.28s ease-out`,
      }}
    >
      <Avatar
        sx={{
          width: 28,
          height: 28,
          fontSize: 14,
          background: isUser
            ? "linear-gradient(135deg, #64748B, #94A3B8)"
            : GRADIENT,
          boxShadow: isUser
            ? "0 2px 8px rgba(100, 116, 139, 0.3)"
            : "0 2px 8px rgba(139, 92, 246, 0.35)",
          flexShrink: 0,
        }}
      >
        {isUser ? "U" : <AutoAwesomeIcon sx={{ fontSize: 16 }} />}
      </Avatar>

      <Box
        sx={{
          px: 1.75,
          py: 1.25,
          borderRadius: 3,
          borderTopRightRadius: isUser ? 0.5 : 3,
          borderTopLeftRadius: isUser ? 3 : 0.5,
          background: isUser
            ? GRADIENT
            : (theme) => alpha(theme.palette.background.paper, 0.95),
          color: isUser ? "#fff" : "text.primary",
          border: isUser
            ? "none"
            : (theme) => `1px solid ${theme.palette.divider}`,
          boxShadow: isUser
            ? "0 4px 14px rgba(139, 92, 246, 0.28)"
            : (theme) =>
                `0 2px 10px ${alpha(theme.palette.common.black, 0.06)}`,
          overflowWrap: "anywhere",
        }}
      >
        <Typography
          variant="body2"
          sx={{
            whiteSpace: "pre-wrap",
            lineHeight: 1.55,
            fontSize: "0.875rem",
          }}
        >
          {message.content}
        </Typography>
      </Box>
    </Box>
  );
};

const TypingIndicator = () => (
  <Box
    sx={{
      display: "flex",
      gap: 1,
      alignSelf: "flex-start",
      alignItems: "flex-end",
      animation: `${slideIn} 0.28s ease-out`,
    }}
  >
    <Avatar
      sx={{
        width: 28,
        height: 28,
        fontSize: 14,
        background: GRADIENT,
        boxShadow: "0 2px 8px rgba(139, 92, 246, 0.35)",
      }}
    >
      <AutoAwesomeIcon sx={{ fontSize: 16 }} />
    </Avatar>

    <Box
      sx={{
        px: 2,
        py: 1.5,
        borderRadius: 3,
        borderTopLeftRadius: 0.5,
        bgcolor: (theme) => alpha(theme.palette.background.paper, 0.95),
        border: (theme) => `1px solid ${theme.palette.divider}`,
        display: "flex",
        gap: 0.75,
        alignItems: "center",
      }}
    >
      {[0, 1, 2].map((i) => (
        <Box
          key={i}
          sx={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: GRADIENT,
            animation: `${bounce} 1.2s infinite ease-in-out`,
            animationDelay: `${i * 0.15}s`,
          }}
        />
      ))}
    </Box>
  </Box>
);

const LearningAssistant = ({ topicId, levelId }: LearningAssistantProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    createMessage(
      "assistant",
      "Hi there! 👋 I'm your AI Learning Assistant. Ask me anything about this lesson — I'm here to help.",
    ),
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const loadingRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 250);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async () => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || loadingRef.current) return;

    loadingRef.current = true;
    setLoading(true);

    setMessages((prev) => [...prev, createMessage("user", trimmedQuestion)]);
    setQuestion("");

    try {
      const response = await learningAssistant(
        trimmedQuestion,
        topicId,
        levelId,
      );

      if (!response.data.success) {
        throw new Error("Failed to generate an answer.");
      }

      setMessages((prev) => [
        ...prev,
        createMessage(
          "assistant",
          response.data.answer ?? "I couldn't find an answer for that.",
        ),
      ]);
    } catch (error) {
      console.error("Learning assistant error:", error);
      setMessages((prev) => [
        ...prev,
        createMessage(
          "assistant",
          "Sorry, I couldn't generate an answer right now. Please try again.",
        ),
      ]);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating launcher button */}
      <Zoom in={!isOpen} unmountOnExit>
        <Fab
          onClick={() => setIsOpen(true)}
          aria-label="Open AI Learning Assistant"
          sx={{
            position: "fixed",
            bottom: 24,
            right: 24,
            zIndex: 1300,
            width: 60,
            height: 60,
            color: "#fff",
            background: GRADIENT,
            backgroundSize: "200% 200%",
            transition: "transform 0.25s ease, background-position 0.6s ease",
            animation: `${pulseGlow} 2.8s ease-in-out infinite`,
            "&:hover": {
              transform: "scale(1.06) rotate(-4deg)",
              backgroundPosition: "100% 0%",
            },
          }}
        >
          <SmartToyIcon sx={{ fontSize: 28 }} />
        </Fab>
      </Zoom>

      {/* Chat window */}
      <Fade in={isOpen} unmountOnExit>
        <Paper
          elevation={0}
          sx={{
            position: "fixed",
            bottom: { xs: 0, sm: 24 },
            right: { xs: 0, sm: 24 },
            width: { xs: "100%", sm: 400 },
            height: { xs: "100dvh", sm: 580 },
            maxHeight: { xs: "100dvh", sm: "85vh" },
            zIndex: 1300,
            borderRadius: { xs: 0, sm: 4 },
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            bgcolor: (theme) => alpha(theme.palette.background.paper, 0.92),
            backdropFilter: "blur(20px) saturate(180%)",
            WebkitBackdropFilter: "blur(20px) saturate(180%)",
            border: (theme) =>
              `1px solid ${alpha(theme.palette.common.white, 0.15)}`,
            boxShadow:
              "0 24px 64px rgba(15, 23, 42, 0.25), 0 8px 24px rgba(139, 92, 246, 0.18)",
          }}
        >
          {/* Header */}
          <Box
            sx={{
              position: "relative",
              px: 2.5,
              py: 2,
              color: "#fff",
              background: GRADIENT,
              overflow: "hidden",
              "&::after": {
                content: '""',
                position: "absolute",
                inset: 0,
                background:
                  "radial-gradient(circle at 20% 0%, rgba(255,255,255,0.25), transparent 60%)",
                pointerEvents: "none",
              },
            }}
          >
            <Box
              sx={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Avatar
                  sx={{
                    width: 38,
                    height: 38,
                    bgcolor: "rgba(255,255,255,0.22)",
                    backdropFilter: "blur(6px)",
                    border: "1px solid rgba(255,255,255,0.3)",
                  }}
                >
                  <SmartToyIcon sx={{ fontSize: 22 }} />
                </Avatar>

                <Box>
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.95rem",
                      lineHeight: 1.2,
                    }}
                  >
                    AI Learning Assistant
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.75,
                      mt: 0.25,
                    }}
                  >
                    <Box
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        bgcolor: "#4ADE80",
                        boxShadow: "0 0 6px #4ADE80",
                      }}
                    />
                    <Typography
                      variant="caption"
                      sx={{ opacity: 0.9, fontSize: "0.7rem" }}
                    >
                      Online · Ready to help
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <IconButton
                onClick={() => setIsOpen(false)}
                aria-label="Close AI Learning Assistant"
                size="small"
                sx={{
                  color: "#fff",
                  bgcolor: "rgba(255,255,255,0.12)",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.24)" },
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>

          {/* Messages */}
          <Box
            sx={{
              flex: 1,
              px: 2,
              py: 2.5,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 1.75,
              background:
                "radial-gradient(circle at 100% 0%, rgba(139,92,246,0.06), transparent 45%), radial-gradient(circle at 0% 100%, rgba(99,102,241,0.06), transparent 45%)",
              "&::-webkit-scrollbar": { width: 6 },
              "&::-webkit-scrollbar-thumb": {
                bgcolor: (theme) => alpha(theme.palette.text.primary, 0.15),
                borderRadius: 3,
              },
            }}
          >
            {messages.map((message) => (
              <ChatBubble key={message.id} message={message} />
            ))}

            {loading && <TypingIndicator />}

            <div ref={messagesEndRef} />
          </Box>

          {/* Input */}
          <Box
            sx={{
              p: 1.5,
              px: 2,
              borderTop: (theme) => `1px solid ${theme.palette.divider}`,
              bgcolor: (theme) => alpha(theme.palette.background.paper, 0.9),
              backdropFilter: "blur(12px)",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "flex-end",
                gap: 1,
                p: 0.5,
                pl: 2,
                borderRadius: 4,
                border: (theme) => `1.5px solid ${theme.palette.divider}`,
                transition: "border-color 0.2s, box-shadow 0.2s",
                "&:focus-within": {
                  borderColor: "#8B5CF6",
                  boxShadow: "0 0 0 4px rgba(139, 92, 246, 0.12)",
                },
              }}
            >
              <TextField
                inputRef={inputRef}
                fullWidth
                multiline
                maxRows={4}
                variant="standard"
                placeholder="Ask a question…"
                value={question}
                disabled={loading}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                slotProps={{
                  input: { disableUnderline: true },
                }}
                sx={{ py: 0.75 }}
              />

              <IconButton
                onClick={handleSend}
                disabled={!question.trim() || loading}
                aria-label="Send message"
                sx={{
                  width: 38,
                  height: 38,
                  color: "#fff",
                  background: GRADIENT,
                  transition: "transform 0.2s, opacity 0.2s",
                  "&:hover": {
                    background: GRADIENT,
                    transform: "scale(1.08)",
                  },
                  "&.Mui-disabled": {
                    background: (theme) =>
                      theme.palette.action.disabledBackground,
                    color: (theme) => theme.palette.action.disabled,
                  },
                }}
              >
                {loading ? (
                  <CircularProgress size={18} sx={{ color: "#fff" }} />
                ) : (
                  <SendRoundedIcon sx={{ fontSize: 20 }} />
                )}
              </IconButton>
            </Box>

            <Typography
              variant="caption"
              sx={{
                display: "block",
                textAlign: "center",
                mt: 1,
                fontSize: "0.68rem",
                color: "text.disabled",
              }}
            >
              AI can make mistakes. Verify important information.
            </Typography>
          </Box>
        </Paper>
      </Fade>
    </>
  );
};

export default LearningAssistant;
