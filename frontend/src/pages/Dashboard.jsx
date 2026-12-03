import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import WorkspaceSidebar from "../components/workspace/WorkspaceSidebar";
import WorkspacePanels from "../components/workspace/WorkspacePanels";
import ConversationPanel from "../components/workspace/ConversationPanel";
import LiveBrowserPanel from "../components/workspace/LiveBrowserPanel";
import TechnicalLogs from "../components/workspace/TechnicalLogs";
import WorkspaceDialog from "../components/workspace/WorkspaceDialog";
import UserCredentials from "../components/workspace/UserCredentials";
import { ThemeToggle } from "../components/Theme";
import { buildWebSocketUrl, chatIdToStableInt, createTextMessage } from "../components/workspace/runLaunch";
import userNotificationSound from "../../assets/audio/user-notification.mp3";
import "./Dashboard.css";

export default function Dashboard() {
  const defaultServiceForm = {
    id: null,
    serviceName: "",
    email: "",
    username: "",
    password: "",
    notes: "",
  };
  const defaultPaymentForm = {
    id: null,
    cardNickname: "",
    cardholderName: "",
    cardNumber: "",
    expiryMonth: "",
    expiryYear: "",
    cvv: "",
    billingZip: "",
  };
  const defaultExperienceForm = {
    id: null,
    entryType: "work",
    title: "",
    organization: "",
    location: "",
    startDate: "",
    endDate: "",
    isCurrent: false,
    description: "",
  };
  
  const [conversations, setConversations] = useState(() => [
    { id: crypto.randomUUID(), title: "", messages: [] },
  ]);
  const [agentPrompt, setAgentPrompt] = useState(localStorage.getItem("agentPrompt") || "");
  const [activeChatId, setActiveChatId] = useState(conversations[0].id);
  const [showUserCredentials, setShowUserCredentials] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [firstname, setFirstname] = useState("");
  const [fullName, setFullName] = useState(localStorage.getItem("fullName") || "");

  const [input, setInput] = useState("");
  const [phoneNumber, setPhoneNumber] = useState(localStorage.getItem("phoneNumber") || "");
  const [address, setAddress] = useState(localStorage.getItem("address") || "");
  const [email, setEmail] = useState(localStorage.getItem("email") || "");

  // verify user values
  const [password, setPassword] = useState("");
  const [didUserVerifyIdentity, setDidUserVerifyIdentity] = useState(false);
  const [verificationError, setVerificationError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const verificationRef = useRef(null);

  const activeChat = conversations.find((c) => c.id === activeChatId) || conversations[0];
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const activeChatIdRef = useRef(activeChatId);

  //Store live frames
  const [liveFrame, setLiveFrame] = useState(null);
  const socketRef = useRef(null);
  const [isHITL, setIsHITL] = useState(false);
  const isHITLRef = useRef(false);
  const browserImgRef = useRef(null);
  const notificationAudioRef = useRef(null);

  const [activeRun, setActiveRun] = useState(null);
  const runRef = useRef(null);
  const chatSocketRef = useRef(null);
  const [agentSessionsByChat, setAgentSessionsByChat] = useState({});
  const [userCredentialsList, setUserCredentialsList] = useState(() => {
    const raw = localStorage.getItem("userCredentialsList");
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [paymentMethods, setPaymentMethods] = useState(() => {
    const raw = localStorage.getItem("userPaymentMethods");
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [serviceForm, setServiceForm] = useState({ ...defaultServiceForm });
  const [serviceView, setServiceView] = useState({ mode: "list", selectedId: null });
  const [paymentForm, setPaymentForm] = useState({ ...defaultPaymentForm });
  const [paymentView, setPaymentView] = useState({ mode: "list", selectedId: null });
  const [experienceEntries, setExperienceEntries] = useState(() => {
    const raw = localStorage.getItem("userExperienceEntries");
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [experienceView, setExperienceView] = useState({ mode: "list", selectedId: null });
  const [experienceForm, setExperienceForm] = useState(defaultExperienceForm);


  useEffect(() => {
    const audio = new Audio(userNotificationSound);
    audio.preload = "auto";
    notificationAudioRef.current = audio;

    return () => {
      audio.pause();
      notificationAudioRef.current = null;
    };
  }, []);

  const sanitizeAgentLogLine = (line) => {
    const raw = String(line ?? "").trim();
    if (!raw) return "";

    const cleaned = raw.replace(/-{3,}/g, "").replace(/\s{2,}/g, " ").trim();
    if (!cleaned) return "";

    const separatorIndex = cleaned.indexOf(":");
    if (separatorIndex < 0) return cleaned;

    const source = cleaned.slice(0, separatorIndex + 1);
    const content = cleaned.slice(separatorIndex + 1).trim();
    if (!content) return "";
    return `${source} ${content}`;
  };

  const appendMessageToChat = useCallback((chatId, text, isUser, channel = "main") => {
    setConversations((prev) =>
      prev.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              messages: [...chat.messages, createTextMessage(text, isUser, channel)],
              title: chat.messages.length === 0 && isUser ? text.slice(0, 20) : chat.title,
            }
          : chat
      )
    );
  }, []);

  const buildAgentCredentialsPayload = () => ({
    fullName: fullName || "",
    address: address || "",
    phoneNumber: phoneNumber || "",
    email: email || "",
    userCredentialsList: Array.isArray(userCredentialsList) ? userCredentialsList : [],
    userPaymentMethods: Array.isArray(paymentMethods) ? paymentMethods : [],
    userExperienceEntries: Array.isArray(experienceEntries) ? experienceEntries : [],
  });

  const updateSession = (chatId, sessionId, update) => {
    setAgentSessionsByChat((prev) => ({
      ...prev,
      [chatId]: (prev[chatId] || []).map((session) => session.id === sessionId ? update(session) : session),
    }));
  };

  const startAgentSession = (chatId, id, prompt) => {
    setAgentSessionsByChat((prev) => ({
      ...prev,
      [chatId]: [...(prev[chatId] || []), {
        id, prompt, logs: [], chatMessages: [], status: "running", progress: ["Preparing the run"],
      }],
    }));
    setConversations((prev) => prev.map((chat) =>
      chat.id === chatId && !chat.title ? { ...chat, title: prompt.slice(0, 64) } : chat
    ));
  };

  const setRunPhase = (run, phase, milestone) => {
    if (runRef.current !== run) return;
    run.phase = phase;
    setActiveRun({ ...run });
    updateSession(run.chatId, run.id, (session) => ({
      ...session,
      notice: "",
      progress: session.progress.at(-1) === milestone ? session.progress : [...session.progress, milestone],
    }));
  };


  const appendAgentLogLine = (chatId, sessionId, line) => {
    const sanitizedLine = sanitizeAgentLogLine(line);
    if (!sanitizedLine) {
      return;
    }

    setAgentSessionsByChat((prev) => ({
      ...prev,
      [chatId]: (prev[chatId] || []).map((session) =>
        session.id === sessionId
          ? { ...session, logs: [...session.logs, sanitizedLine] }
          : session
      ),
    }));
  };

  const appendSessionChatMessage = useCallback((chatId, sessionId, text, isUser) => {
    setAgentSessionsByChat((prev) => ({
      ...prev,
      [chatId]: (prev[chatId] || []).map((session) =>
        session.id === sessionId
          ? {
              ...session,
              chatMessages: [...session.chatMessages, createTextMessage(text, isUser, "chat-socket")],
            }
          : session
      ),
    }));
  }, []);

  const playUserNotification = () => {
    const audio = notificationAudioRef.current;
    if (!audio) return;

    audio.pause();
    audio.currentTime = 0;

    const playPromise = audio.play();
    if (playPromise?.catch) {
      playPromise.catch((err) => {
        console.warn("Unable to play notification sound:", err);
      });
    }
  };

  const setHitlState = (nextState) => {
    isHITLRef.current = nextState;
    setIsHITL(nextState);
  };

  const sendBrowserInput = (payload) => {
    const socket = socketRef.current;
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: "INPUT", ...payload }));
    }
  };

  const handleBrowserClick = (e) => {
    const img = browserImgRef.current;
    if (!img) return;
    const rect = img.getBoundingClientRect();
    const scaleX = 1280 / rect.width;
    const scaleY = 720 / rect.height;
    const x = Math.round((e.clientX - rect.left) * scaleX);
    const y = Math.round((e.clientY - rect.top) * scaleY);
    sendBrowserInput({ inputType: "mouse", action: "mousePressed", x, y, button: "left", clickCount: 1 });
    sendBrowserInput({ inputType: "mouse", action: "mouseReleased", x, y, button: "left", clickCount: 1 });
  };

  const handleBrowserKeyDown = (e) => {
    e.preventDefault();
    const isPrintable = e.key.length === 1;
    sendBrowserInput({
      inputType: "key",
      action: isPrintable ? "keyDown" : "rawKeyDown",
      key: e.key,
      code: e.code,
      keyCode: e.keyCode,
      modifiers:
        (e.altKey ? 1 : 0) |
        (e.ctrlKey ? 2 : 0) |
        (e.metaKey ? 4 : 0) |
        (e.shiftKey ? 8 : 0),
    });
    if (isPrintable) {
      sendBrowserInput({
        inputType: "key",
        action: "char",
        key: e.key,
        code: e.code,
        keyCode: e.key.charCodeAt(0),
        text: e.key,
        unmodifiedText: e.key,
      });
    }
  };

  const handleBrowserKeyUp = (e) => {
    e.preventDefault();
    sendBrowserInput({
      inputType: "key",
      action: "keyUp",
      key: e.key,
      code: e.code,
      keyCode: e.keyCode,
    });
  };

  const handleBrowserScroll = (e) => {
    const img = browserImgRef.current;
    if (!img) return;
    const rect = img.getBoundingClientRect();
    const scaleX = 1280 / rect.width;
    const scaleY = 720 / rect.height;
    const x = Math.round((e.clientX - rect.left) * scaleX);
    const y = Math.round((e.clientY - rect.top) * scaleY);
    sendBrowserInput({ inputType: "scroll", x, y, deltaX: e.deltaX, deltaY: e.deltaY });
  };

  const sendThroughChatSocket = (text) => {
    const socket = chatSocketRef.current;
    if (!socket || !text.trim()) return;

    if (socket.readyState === WebSocket.OPEN) {
      socket.send(text);
      return;
    }

    if (socket.readyState === WebSocket.CONNECTING) {
      socket.addEventListener(
        "open",
        () => {
          socket.send(text);
        },
        { once: true }
      );
    }
  };

  const closeRun = (run, label, interrupted = false) => {
    if (runRef.current !== run) return;
    runRef.current = null;
    socketRef.current = null;
    setLiveFrame(null);
    setHitlState(false);
    updateSession(run.chatId, run.id, (session) => ({
      ...session,
      status: interrupted ? "interrupted" : "ended",
      notice: label,
      progress: [...session.progress, label],
    }));
    setActiveRun(null);
  };

  const handleStop = () => {
    const run = runRef.current;
    const socket = socketRef.current;
    if (!run || run.phase === "stopping" || socket?.readyState !== WebSocket.OPEN) return;
    socket.send(JSON.stringify({ type: "abort_run", content: "stop" }));
    setRunPhase(run, "stopping", "Stop requested");
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const prompt = input.trim();
    const active = runRef.current;

    if (active) {
      if (active.chatId !== activeChatIdRef.current || !["running", "waiting"].includes(active.phase)) return;
      const socket = socketRef.current;
      if (socket?.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "user_hitl_reply", content: prompt }));
      } else {
        sendThroughChatSocket(prompt);
      }
      appendSessionChatMessage(active.chatId, active.id, prompt, true);
      setInput("");
      return;
    }

    const chatId = activeChatIdRef.current;
    const id = crypto.randomUUID();
    const run = { id, chatId, phase: "starting", controller: new AbortController(), ended: false, stopAcknowledged: false };
    runRef.current = run;
    setActiveRun(run);
    setInput("");
    const credentials = buildAgentCredentialsPayload();
    startAgentSession(chatId, id, prompt);

    try {
      const token = localStorage.getItem("token") || "";
      await fetch("/api/users/store-credentials", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ session_id: id, credentials }),
        signal: run.controller.signal,
      });
    } catch (error) {
      if (!run.controller.signal.aborted) console.error("Couldn’t store credentials for this run:", error);
    }
    if (runRef.current !== run) return;

    let socket;
    try {
      socket = new WebSocket(buildWebSocketUrl(`/ws/stream/${chatIdToStableInt(chatId)}`, { prompt, session_id: id }));
    } catch {
      closeRun(run, "Couldn’t connect", true);
      return;
    }
    socketRef.current = socket;

    function waitForInput() {
      if (run.phase === "stopping") return;
      if (!isHITLRef.current) playUserNotification();
      setHitlState(true);
      setRunPhase(run, "waiting", "Waiting for your input");
    }

    socket.onopen = () => setRunPhase(run, "running", "Run connected");
    socket.onmessage = (event) => {
      if (runRef.current !== run) return;
      let message;
      try {
        message = JSON.parse(event.data);
      } catch {
        return;
      }

      switch (message?.type) {
        case "FRAME":
          if (!run.receivedFrame) {
            run.receivedFrame = true;
            updateSession(chatId, id, (session) => (
              session.notice === "Warming up browser..." ? { ...session, notice: "" } : session
            ));
          }
          setLiveFrame(`data:image/jpeg;base64,${message.data}`);
          break;
        case "STATUS":
          appendAgentLogLine(chatId, id, `STATUS: ${message.content}`);
          if (message.content === "Agent finished task.") {
            run.ended = true;
            socket.close();
          } else {
            if (message.content === "Abort requested. Stopping agent...") run.stopAcknowledged = true;
            if (message.content === "Browser failed to open.") run.browserFailed = true;
            if (message.content !== "Warming up browser..." || !run.receivedFrame) {
              updateSession(chatId, id, (session) => ({ ...session, notice: message.content }));
            }
          }
          break;
        case "LOG":
          appendAgentLogLine(chatId, id, `${message.source}: ${message.content}`);
          if (message.content?.includes("[NODE]: __INTERRUPT__")) waitForInput();
          if (run.phase === "waiting" && message.source === "STDOUT" && message.content?.includes("[NODE]: ORCHESTRATOR")) {
            setHitlState(false);
            setRunPhase(run, "running", "Agent resumed");
          }
          break;
        case "CLARIFICATION":
          waitForInput();
          appendSessionChatMessage(chatId, id, message.message, false);
          break;
        case "RESPONSE":
          setHitlState(false);
          setRunPhase(run, run.phase === "stopping" ? "stopping" : "running", "Agent responded");
          appendSessionChatMessage(chatId, id, message.content, false);
          break;
        default:
          break;
      }
    };
    socket.onerror = () => {
      if (runRef.current === run) {
        updateSession(chatId, id, (session) => ({ ...session, notice: "Browser connection interrupted" }));
      }
    };
    socket.onclose = () => {
      const outcome = run.ended
        ? run.stopAcknowledged ? "Run stopped" : run.browserFailed ? "Browser failed to open" : "Run ended"
        : "Browser connection closed";
      closeRun(run, outcome, !run.ended || Boolean(run.browserFailed));
    };
  };

  const selectChat = (id) => {
    if (activeChatIdRef.current === id) return;
    activeChatIdRef.current = id;
    setActiveChatId(id);
    setInput("");
  };

  const handleNewChat = () => {
    const newChat = { id: crypto.randomUUID(), title: "", messages: [] };
    setConversations((prev) => [newChat, ...prev]);
    selectChat(newChat.id);
    if (!runRef.current) inputRef.current?.focus();
  };


  useEffect(() => {
    const controller = new AbortController();
    async function loadProfile() {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("/api/users/", {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        const data = await response.json();
        if (!controller.signal.aborted && data.error === "") setFirstname(data.firstname);
      } catch {
        // The workspace can still run without a personalized greeting.
      }
    }
    loadProfile();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token') || '';
    const wsChatUrl = buildWebSocketUrl(`/ws/chat/${chatIdToStableInt(activeChatIdRef.current)}`, { token });
    const chatSocket = new WebSocket(wsChatUrl);
    chatSocketRef.current = chatSocket;

    chatSocket.onmessage = (event) => {
      const chatId = activeChatIdRef.current;
      const run = runRef.current;

      if (run) {
        appendSessionChatMessage(run.chatId, run.id, event.data, false);
        return;
      }

      appendMessageToChat(chatId, event.data, false, "chat-socket");
    };

    chatSocket.onerror = (error) => {
      console.error('Chat socket error:', error);
    };

    chatSocket.onclose = () => {
      console.log('Chat socket closed.');
    };

    return () => {
      if (chatSocketRef.current) {
        chatSocketRef.current.close();
        chatSocketRef.current = null;
      }

      runRef.current?.controller.abort();
      runRef.current = null;
      verificationRef.current?.abort();
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
    };
  }, [appendMessageToChat, appendSessionChatMessage]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate("/login", { replace: true });
  }

  const handleSaveSettings = () => {
    localStorage.setItem("agentPrompt", agentPrompt);
    setShowSettings(false);
  };

  const verifyUser = async (event) => {
    event.preventDefault();
    if (verificationRef.current) return;
    const token = localStorage.getItem("token");
    if (!token || token === "undefined" || token === "null") {
      handleLogout();
      return;
    }
    const controller = new AbortController();
    verificationRef.current = controller;
    setVerificationError("");
    setVerifying(true);

    try {
      const response = await fetch("/api/users/verify/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (controller.signal.aborted) return;
      if (data.verified === true && data.error === "") {
        setDidUserVerifyIdentity(true);
        setPassword("");
      } else {
        setVerificationError(data.error || "Verification failed.");
      }
    } catch {
      if (!controller.signal.aborted) setVerificationError("Verification failed. Try again.");
    } finally {
      if (verificationRef.current === controller) {
        verificationRef.current = null;
        if (!controller.signal.aborted) setVerifying(false);
      }
    }
  };

  const validateEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value.trim());
  };

  // add credentials function
  const addUserCredentials = () => {
    setServiceView({ mode: "create", selectedId: null });
    setServiceForm({ ...defaultServiceForm });
  }

  const openServiceCard = (serviceId) => {
    const credential = (Array.isArray(userCredentialsList) ? userCredentialsList : []).find(
      (service) => service.id === serviceId
    );
    if (!credential) return;
    setServiceForm({
      id: credential.id,
      serviceName: credential.serviceName || "",
      email: credential.email || "",
      username: credential.username || "",
      password: credential.password || "",
      notes: credential.notes || "",
    });
    setServiceView({ mode: "edit", selectedId: serviceId });
  };

  const handleServiceFormChange = (field, value) => {
    setServiceForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleBackToServices = () => {
    setServiceView({ mode: "list", selectedId: null });
    setServiceForm({ ...defaultServiceForm });
  };

  const saveServiceCredential = () => {
    if (!serviceForm.serviceName.trim()) {
      alert("Service name is required.");
      return;
    }
    if (serviceForm.email && !validateEmail(serviceForm.email)) {
      alert("Please enter a valid email address.");
      return;
    }

    const payload = {
      id: serviceForm.id || crypto.randomUUID(),
      serviceName: serviceForm.serviceName.trim(),
      email: serviceForm.email.trim(),
      username: serviceForm.username.trim(),
      password: serviceForm.password,
      notes: serviceForm.notes.trim(),
      updatedAt: new Date().toISOString(),
    };

    setUserCredentialsList((prev) => {
      const safePrev = Array.isArray(prev) ? prev : [];
      if (serviceView.mode === "create") return [...safePrev, payload];
      return safePrev.map((service) => (service.id === payload.id ? payload : service));
    });
    handleBackToServices();
  };

  const deleteServiceCredential = () => {
    if (!serviceView.selectedId) return;
    setUserCredentialsList((prev) =>
      (Array.isArray(prev) ? prev : []).filter((service) => service.id !== serviceView.selectedId)
    );
    handleBackToServices();
  };

  const createPaymentMethod = () => {
    setPaymentView({ mode: "create", selectedId: null });
    setPaymentForm({ ...defaultPaymentForm });
  };

  const openPaymentCard = (paymentId) => {
    const payment = paymentMethods.find((method) => method.id === paymentId);
    if (!payment) return;
    setPaymentForm({
      id: payment.id,
      cardNickname: payment.cardNickname || "",
      cardholderName: payment.cardholderName || "",
      cardNumber: payment.cardNumber || "",
      expiryMonth: payment.expiryMonth || "",
      expiryYear: payment.expiryYear || "",
      cvv: payment.cvv || "",
      billingZip: payment.billingZip || "",
    });
    setPaymentView({ mode: "edit", selectedId: paymentId });
  };

  const handlePaymentFormChange = (field, value) => {
    setPaymentForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleBackToPayments = () => {
    setPaymentView({ mode: "list", selectedId: null });
    setPaymentForm({ ...defaultPaymentForm });
  };

  const savePaymentMethod = () => {
    const cardDigits = paymentForm.cardNumber.replace(/\D/g, "");
    if (!paymentForm.cardNickname.trim()) {
      alert("Card name is required.");
      return;
    }
    if (!paymentForm.cardholderName.trim()) {
      alert("Cardholder name is required.");
      return;
    }
    if (cardDigits.length < 12 || cardDigits.length > 19) {
      alert("Please enter a valid card number.");
      return;
    }

    const payload = {
      id: paymentForm.id || crypto.randomUUID(),
      cardNickname: paymentForm.cardNickname.trim(),
      cardholderName: paymentForm.cardholderName.trim(),
      cardNumber: cardDigits,
      maskedCardNumber: `**** **** **** ${cardDigits.slice(-4)}`,
      expiryMonth: paymentForm.expiryMonth.trim(),
      expiryYear: paymentForm.expiryYear.trim(),
      cvv: paymentForm.cvv.trim(),
      billingZip: paymentForm.billingZip.trim(),
      updatedAt: new Date().toISOString(),
    };

    setPaymentMethods((prev) => {
      if (paymentView.mode === "create") return [...prev, payload];
      return prev.map((method) => (method.id === payload.id ? payload : method));
    });
    handleBackToPayments();
  };

  const deletePaymentMethod = () => {
    if (!paymentView.selectedId) return;
    setPaymentMethods((prev) => prev.filter((method) => method.id !== paymentView.selectedId));
    handleBackToPayments();
  };

  const createExperienceEntry = () => {
    setExperienceView({ mode: "create", selectedId: null });
    setExperienceForm({ ...defaultExperienceForm });
  };

  const openExperienceCard = (entryId) => {
    const entry = experienceEntries.find((item) => item.id === entryId);
    if (!entry) return;
    setExperienceForm({
      id: entry.id,
      entryType: entry.entryType || "work",
      title: entry.title || "",
      organization: entry.organization || "",
      location: entry.location || "",
      startDate: entry.startDate || "",
      endDate: entry.endDate || "",
      isCurrent: Boolean(entry.isCurrent),
      description: entry.description || "",
    });
    setExperienceView({ mode: "edit", selectedId: entryId });
  };

  const handleExperienceFormChange = (field, value) => {
    setExperienceForm((prev) => {
      if (field === "isCurrent" && value === true) {
        return { ...prev, isCurrent: true, endDate: "" };
      }
      return { ...prev, [field]: value };
    });
  };

  const handleBackToExperience = () => {
    setExperienceView({ mode: "list", selectedId: null });
    setExperienceForm({ ...defaultExperienceForm });
  };

  const saveExperienceEntry = () => {
    if (!experienceForm.title.trim()) {
      alert(experienceForm.entryType === "education" ? "Degree/program is required." : "Job title is required.");
      return;
    }
    if (!experienceForm.organization.trim()) {
      alert(experienceForm.entryType === "education" ? "School/institution is required." : "Company is required.");
      return;
    }
    if (!experienceForm.startDate) {
      alert("Start date is required.");
      return;
    }
    if (!experienceForm.isCurrent && !experienceForm.endDate) {
      alert("End date is required unless this is current.");
      return;
    }

    const payload = {
      id: experienceForm.id || crypto.randomUUID(),
      entryType: experienceForm.entryType,
      title: experienceForm.title.trim(),
      organization: experienceForm.organization.trim(),
      location: experienceForm.location.trim(),
      startDate: experienceForm.startDate,
      endDate: experienceForm.isCurrent ? "" : experienceForm.endDate,
      isCurrent: Boolean(experienceForm.isCurrent),
      description: experienceForm.description.trim(),
      updatedAt: new Date().toISOString(),
    };

    setExperienceEntries((prev) => {
      if (experienceView.mode === "create") return [...prev, payload];
      return prev.map((entry) => (entry.id === payload.id ? payload : entry));
    });
    handleBackToExperience();
  };

  const deleteExperienceEntry = () => {
    if (!experienceView.selectedId) return;
    setExperienceEntries((prev) => prev.filter((entry) => entry.id !== experienceView.selectedId));
    handleBackToExperience();
  };

  const handleSaveGeneralUserData = () => {
    verificationRef.current?.abort();
    verificationRef.current = null;
    setVerifying(false);
    setVerificationError("");
    localStorage.setItem("fullName", fullName); // persistence
    localStorage.setItem("address", address); // persistence
    localStorage.setItem("phoneNumber", phoneNumber); // persistence
    localStorage.setItem("email", email); // persistence
    localStorage.setItem("userCredentialsList", JSON.stringify(userCredentialsList)); // persistence
    localStorage.setItem("userPaymentMethods", JSON.stringify(paymentMethods)); // persistence
    localStorage.setItem("userExperienceEntries", JSON.stringify(experienceEntries)); // persistence

    setPassword('');
    setDidUserVerifyIdentity(false);
    setShowUserCredentials(false);
  };

  useEffect(() => {
    localStorage.setItem("userCredentialsList", JSON.stringify(userCredentialsList));
  }, [userCredentialsList]);

  useEffect(() => {
    localStorage.setItem("userPaymentMethods", JSON.stringify(paymentMethods));
  }, [paymentMethods]);

  useEffect(() => {
    localStorage.setItem("userExperienceEntries", JSON.stringify(experienceEntries));
  }, [experienceEntries]);

  const messages = activeChat.messages.filter((message) => message.channel !== "chat-socket");
  const sessions = agentSessionsByChat[activeChatId] || [];
  const latestSession = sessions.at(-1);
  const ownRun = activeRun?.chatId === activeChatId;
  const phase = activeRun ? ownRun ? activeRun.phase : "other" : "idle";
  const displayedFrame = ownRun ? liveFrame : null;

  return (
    <div className="workspace">
      <WorkspaceSidebar conversations={conversations.filter(({ title }) => title)} activeChatId={activeChatId}
        onNewTask={handleNewChat} onSelect={selectChat} onSettings={() => setShowSettings(true)} />
      <main className="workspace-main">
        <div className="workspace-top">
          <h1>Workspace</h1>
          <ThemeToggle />
        </div>
        <WorkspacePanels
          conversation={
            <ConversationPanel firstname={firstname} messages={messages} sessions={sessions}
              phase={phase} input={input} onInput={setInput} onSend={handleSend} inputRef={inputRef}
              onReturnToRun={() => selectChat(activeRun.chatId)} />
          }
          browser={
            <LiveBrowserPanel phase={phase} frame={displayedFrame}
              notice={phase === "other" ? "" : latestSession?.notice}
              interactive={Boolean(displayedFrame && isHITL && phase === "waiting")}
              canStop={ownRun && ["running", "waiting"].includes(phase)}
              imgRef={browserImgRef} onStop={handleStop}
              handlers={{ click: handleBrowserClick, keyDown: handleBrowserKeyDown, keyUp: handleBrowserKeyUp, scroll: handleBrowserScroll }} />
          }
        />
        <TechnicalLogs session={latestSession} />
      </main>

      {showSettings && (
        <WorkspaceDialog title="Settings" onClose={() => setShowSettings(false)}>
          <form className="workspace-settings" onSubmit={(event) => { event.preventDefault(); handleSaveSettings(); }}>
            <label className="auth-field">
              Saved prompt
              <textarea className="ui-field" value={agentPrompt} onChange={(event) => setAgentPrompt(event.target.value)} />
            </label>
            <p>Saved on this device for reference. Paste it into the task input to use it.</p>
            <div className="workspace-settings-actions">
              <button className="ui-button ui-primary">Save prompt</button>
              <button type="button" className="ui-button" onClick={() => { setShowSettings(false); setShowUserCredentials(true); }}>
                User credentials
              </button>
              <button type="button" className="ui-button" onClick={handleLogout}>Sign out</button>
            </div>
          </form>
        </WorkspaceDialog>
      )}


      {/* ---------- USER CREDENTIALS MODAL ---------- */}
      {showUserCredentials && (
        <WorkspaceDialog title="User credentials" onClose={handleSaveGeneralUserData} wide>
          {didUserVerifyIdentity ? (
              // TRUE - show the previously defined user credentials
              <div className="user-credentials-body">
                <UserCredentials 
                fullName={fullName} setFullName={setFullName} 
                address={address} setAddress={setAddress}
                phoneNumber={phoneNumber} setPhoneNumber={setPhoneNumber}
                email={email} setEmail={setEmail}
                serviceCredentials={userCredentialsList}
                serviceForm={serviceForm}
                serviceView={serviceView}
                onOpenService={openServiceCard}
                onCreateService={addUserCredentials}
                onServiceFormChange={handleServiceFormChange}
                onSaveService={saveServiceCredential}
                onDeleteService={deleteServiceCredential}
                onBackToServices={handleBackToServices}
                paymentMethods={paymentMethods}
                paymentView={paymentView}
                paymentForm={paymentForm}
                onCreatePayment={createPaymentMethod}
                onOpenPayment={openPaymentCard}
                onPaymentFormChange={handlePaymentFormChange}
                onSavePayment={savePaymentMethod}
                onDeletePayment={deletePaymentMethod}
                onBackToPayments={handleBackToPayments}
                experienceEntries={experienceEntries}
                experienceView={experienceView}
                experienceForm={experienceForm}
                onCreateExperience={createExperienceEntry}
                onOpenExperience={openExperienceCard}
                onExperienceFormChange={handleExperienceFormChange}
                onSaveExperience={saveExperienceEntry}
                onDeleteExperience={deleteExperienceEntry}
                onBackToExperience={handleBackToExperience}
              />
              </div>

            ) : (
              // FALSE - prompt user to verify their identity first
              <form className="password-verification-group" onSubmit={verifyUser}>
                <h3 className="password-prompt">Please enter your password.</h3>
                <input 
                  className="small-input password-input" 
                  placeholder="Your Password" 
                  type="password" autoComplete="current-password" aria-label="Your password" required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}  
                ></input>
                {verificationError && <p role="alert" className="ui-error">{verificationError}</p>}
                <button className="ui-button ui-primary" type="submit" disabled={verifying}>
                  {verifying ? "Verifying…" : "Verify identity"}
                </button>
              </form>
            )}

        </WorkspaceDialog>
      )}
    </div>
  );
}
