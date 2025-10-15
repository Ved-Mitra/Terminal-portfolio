import React, { useState, useEffect, useRef } from "react";
import "./index.css";

const commands = {
  help: `Available commands:
- help: Show this help
- about: Who I am
- projects: My work
- contact: How to reach me
- clear: Clear screen`,
  about: `Hi, I’m Your Name.
I’m a developer interested in web, AI, and embedded systems.
Use 'projects' to see my work!`,
  projects: `My Projects:
- Project A — description + link
- Project B — description + link`,
  contact: `You can reach me at:
email@example.com
LinkedIn: linkedin.com/in/yourname
GitHub: github.com/yourname`,
};

const playTypeSound = () => {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(800, ctx.currentTime);
  gain.gain.setValueAtTime(0.05, ctx.currentTime);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.05);
};

const CommandOutput = ({ cmd, out }) => {
  const [display, setDisplay] = useState("");

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setDisplay(out.slice(0, i));
      if (out[i]) playTypeSound();
      i++;
      if (i > out.length) clearInterval(interval);
    }, 25);
    return () => clearInterval(interval);
  }, [out]);

  return (
    <div className="mb-2 fade-in">
      <div>
        <span>➜</span> {cmd}
      </div>
      <div className="pl-4 whitespace-pre-wrap text-green-400 glow-text">{display}</div>
    </div>
  );
};

const CommandInput = ({ value, onChange, onSubmit, cursorVisible }) => {
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <form onSubmit={onSubmit} className="flex">
      <span className="mr-2 text-green-400 glow-text">➜</span>
      <div className="relative flex-1">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-black border-none outline-none text-green-400 font-mono glow-text caret-transparent"
        />
        {cursorVisible && <span className="cursor-block absolute">{""}</span>}
      </div>
    </form>
  );
};

export default function App() {
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState("");
  const [cursorVisible, setCursorVisible] = useState(true);
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const outputRef = useRef(null);

  useEffect(() => {
    outputRef.current?.scrollTo(0, outputRef.current.scrollHeight);
  }, [history]);

  const runCommand = (cmd) => {
    const parts = cmd.trim().split(" ");
    const base = parts[0].toLowerCase();

    if (base === "clear") {
      setHistory([]);
      return;
    }

    const result = commands[base] || `Command not found: ${base}`;
    setHistory((h) => [...h, { command: cmd, output: result }]);
    setCommandHistory((prev) => [...prev, cmd]);
    setHistoryIndex(-1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    runCommand(input);
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex =
          historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex]);
      } else {
        setHistoryIndex(-1);
        setInput("");
      }
    }
  };

  return (
    <div
      className="w-full h-screen bg-black text-green-400 font-mono flex justify-center items-center fade-in"
      onKeyDown={handleKeyDown}
      tabIndex="0"
    >
      <div className="w-full max-w-2xl h-[90vh] border border-green-600 p-4 overflow-hidden shadow-[0_0_20px_#00ff99] rounded-2xl">
        <div ref={outputRef} className="flex-1 overflow-y-auto mb-2 h-[80vh]">
          {history.map((item, idx) => (
            <CommandOutput key={idx} cmd={item.command} out={item.output} />
          ))}
        </div>
        <CommandInput
          value={input}
          onChange={setInput}
          onSubmit={handleSubmit}
          cursorVisible={cursorVisible}
        />
      </div>
    </div>
  );
}
