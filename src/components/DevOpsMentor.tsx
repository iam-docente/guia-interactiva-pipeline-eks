import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Sparkles, User, ShieldAlert, Cpu } from "lucide-react";
import { ChatMessage } from "../types";

export default function DevOpsMentor() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "initial",
      role: "model",
      text: "¡Hola! Soy tu **Profesor Virtual de DevOps para DUOC-UC** 🇨🇱.\n\nEstoy aquí para guiarte en el Lab de la **Actividad 3.4: Construcción de un pipeline EKS con GitHub Actions**.\n\n¿Tienes alguna duda sobre Docker, secretos de AWS Academy, el archivo de workflow YAML o comandos de kubectl? ¡Escríbeme o haz clic en uno de los accesos rápidos de abajo!",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    { label: "🔑 AWS Token vencido", text: "¿Qué hago si expira mi AWS_SESSION_TOKEN de AWS Academy?" },
    { label: "☸️ Error kubernetes connection", text: "Me da erroŕ 'Could not connect' al correr kubectl deploy" },
    { label: "🐳 ¿Cómo escribo mi Dockerfile?", text: "¿Cómo debe estructurarse el Dockerfile del frontend en tienda-perritos?" },
    { label: "📂 Estructura de carpetas", text: "¿Cuál es la estructura exacta que pide la pauta de DUOC para la tienda perritos?" }
  ];

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsLoading(true);

    try {
      // Map history to the core payload
      const historyPayload = messages.map((m) => ({
        role: m.role,
        text: m.text
      }));

      const response = await fetch("/api/mentor/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: text,
          history: historyPayload
        })
      });

      if (!response.ok) {
        throw new Error("Error en conexión con el Mentor");
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "model",
        text: data.text,
        timestamp: new Date()
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (e: any) {
      console.error(e);
      // Fallback
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "model",
          text: "Chicos, disculpen la interrupción. Tuve un pequeño problema de conexión con el cluster Docker/AI.\n\nSin embargo, recuerden: **¡Sigan la guía y actualicen los Secrets de AWS!** Eso soluciona el 95% de los bloqueos de despliegue en EKS.",
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Small custom renderer to handle basic Markdown tags (**bold**, `code`, - bullets, numbered bullets)
  const renderFormattedMessage = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      let formattedLine: React.ReactNode = line;

      // Handle block code indicators
      if (line.startsWith("```")) {
        return null; // Skip markdown syntax dividers or wrap nicely if it has content inside
      }

      // If it looks like code inline or commands block:
      if (line.trim().startsWith("git ") || line.trim().startsWith("kubectl ") || line.trim().startsWith("aws ")) {
        return (
          <pre key={idx} className="bg-slate-950 font-mono text-amber-300 p-2.5 rounded border border-slate-800 text-xs my-2 overflow-x-auto select-all">
            {line}
          </pre>
        );
      }

      // Replace bold tags with react elements
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;
      
      while ((match = boldRegex.exec(line)) !== null) {
        parts.push(line.substring(lastIndex, match.index));
        parts.push(
          <strong key={match.index} className="text-amber-300 font-semibold font-sans">
            {match[1]}
          </strong>
        );
        lastIndex = boldRegex.lastIndex;
      }
      parts.push(line.substring(lastIndex));
      
      // Handle list bullet
      if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
        return (
          <li key={idx} className="ml-4 list-disc text-slate-300 text-xs md:text-sm my-1 leading-relaxed">
            {parts.length > 0 ? parts : line.substring(2)}
          </li>
        );
      }

      // Handle item lines numbering
      if (/^\d+\.\s/.test(line.trim())) {
        const dotIndex = line.indexOf(".");
        return (
          <div key={idx} className="ml-4 text-slate-300 text-xs md:text-sm my-1.5 flex gap-1.5 leading-relaxed">
            <span className="font-bold text-amber-400 font-mono">{line.substring(0, dotIndex + 1)}</span>
            <span>{parts.length > 0 ? parts.slice(1) : line.substring(dotIndex + 1)}</span>
          </div>
        );
      }

      // Handle titles
      if (line.startsWith("### ")) {
        return (
          <h4 key={idx} className="text-sm font-bold text-white uppercase font-display border-b border-slate-800 pb-1 mt-4 mb-2">
            {line.substring(4)}
          </h4>
        );
      }
      
      if (line.startsWith("## ")) {
        return (
          <h3 key={idx} className="text-base font-bold text-amber-400 font-display mt-5 mb-2.5">
            {line.substring(3)}
          </h3>
        );
      }

      return (
        <p key={idx} className="text-slate-300 text-xs md:text-sm my-1 leading-relaxed min-h-[1.2em]">
          {parts.length > 1 ? parts : line}
        </p>
      );
    });
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-[520px] shadow-2xl">
      {/* Bot Header */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400">
            <Cpu className="h-4 w-4 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-xs font-bold text-white font-mono uppercase tracking-wide">
                Prof. Virtual DevOps
              </h3>
              <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-ping" />
            </div>
            <p className="text-[10px] text-slate-400 font-mono">ISY1101 — DUOC-UC</p>
          </div>
        </div>
        <div className="bg-slate-800 text-[10px] text-slate-400 font-mono px-2 py-0.5 rounded border border-slate-750">
          Powered by Gemini 3.5
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/60 font-sans">
        {messages.map((m) => {
          const isBot = m.role === "model";
          return (
            <div
              key={m.id}
              className={`flex items-start gap-2.5 ${isBot ? "justify-start" : "justify-end"}`}
            >
              {isBot && (
                <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center text-amber-400 font-bold border border-slate-700 font-mono text-xs flex-shrink-0">
                  D
                </div>
              )}
              
              <div className={`max-w-[85%] rounded-xl px-4 py-3 text-slate-300 font-sans shadow-md border ${
                isBot 
                  ? "bg-slate-900/90 border-slate-800 text-slate-200" 
                  : "bg-amber-400/10 border-amber-400/20 text-slate-100"
              }`}>
                {renderFormattedMessage(m.text)}
                <div className="text-[9px] text-slate-500 font-mono mt-1.5 text-right uppercase tracking-wider block">
                  {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>

              {!isBot && (
                <div className="w-7 h-7 rounded-full bg-amber-400 text-slate-900 flex items-center justify-center text-xs font-bold font-mono flex-shrink-0">
                  U
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-2 text-slate-400 font-mono text-xs pl-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce [animation-delay:-0.3s]" />
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce [animation-delay:-0.15s]" />
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce" />
            <span className="italic ml-1">Profesor redactando...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Bar */}
      <div className="px-3 py-2 bg-slate-900/90 border-t border-slate-850 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
        {quickPrompts.map((p, idx) => (
          <button
            key={idx}
            disabled={isLoading}
            onClick={() => handleSendMessage(p.text)}
            className="bg-slate-800/80 hover:bg-slate-850 border border-slate-700 px-3 py-1 text-[11px] rounded-full text-slate-300 transition shrink-0 hover:text-white"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Input Message Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputValue);
        }}
        className="p-3 bg-slate-900 border-t border-slate-850 flex gap-2"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Pregúntame sobre kubectl, Dockerfiles, AWS Academy..."
          className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400/50 font-sans"
        />
        <button
          type="submit"
          className="bg-amber-450 hover:bg-amber-500 bg-amber-400 text-slate-900 px-3.5 py-2 rounded-lg font-bold flex items-center justify-center transition focus:outline-none"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
