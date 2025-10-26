import React, { useState, useEffect } from "react";
import {
  FaMagic,
  FaMicrophone,
  FaUpload,
  FaMoon,
  FaSun,
  FaBars,
} from "react-icons/fa";
import axios from "axios";
import Tesseract from "tesseract.js";
import { db } from "./firebase.js";
import { collection, addDoc, getDocs } from "firebase/firestore";
import "./App.css";

function App() {
  const [note, setNote] = useState("");
  const [summary, setSummary] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [history, setHistory] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSummarize = async () => {
    if (!note.trim()) return;
    setIsLoading(true);

    try {
      const response = await axios.post(
        "https://echoai-1-fvst.onrender.com/summarize",
        { text: note }
      );

      const newSummary = response.data.summary;
      setSummary(newSummary);

      await addDoc(collection(db, "summaries"), {
        note,
        summary: newSummary,
        timestamp: new Date(),
      });

      fetchHistory();
    } catch (error) {
      console.error("Error summarizing:", error);
      setSummary("⚠️ Something went wrong. Please try again.");
    }

    setIsLoading(false);
    setMenuOpen(false);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsScanning(true);
    setSummary("");

    try {
      const { data } = await Tesseract.recognize(file, "eng", {
        logger: (m) => console.log(m),
      });

      if (!data.text.trim()) {
        alert("No readable text found in image.");
        return;
      }

      setNote(data.text);
    } catch (error) {
      console.error("OCR Error:", error);
      alert("Failed to read text from image.");
    }

    setIsScanning(false);
    setMenuOpen(false);
  };

  const handleSpeak = () => {
    if (!summary) return;
    const utterance = new SpeechSynthesisUtterance(summary);
    speechSynthesis.speak(utterance);
    setMenuOpen(false);
  };

  const fetchHistory = async () => {
    try {
      const snapshot = await getDocs(collection(db, "summaries"));
      const data = snapshot.docs.map((doc) => doc.data());
      setHistory(data.reverse());
    } catch (error) {
      console.error("Error fetching history:", error);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className={`app-container ${darkMode ? "dark" : ""}`}>
      <div className="theme-toggle">
        <button onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? <FaSun /> : <FaMoon />}
        </button>
      </div>

      <div className="hamburger-menu" onClick={() => setMenuOpen(!menuOpen)}>
        <FaBars />
      </div>

      {menuOpen && (
        <div className="mobile-menu">
          <button onClick={handleSummarize} disabled={isLoading}>
            <FaMagic /> {isLoading ? "Summarizing..." : "Summarize"}
          </button>

          <button onClick={handleSpeak} disabled={!summary}>
            <FaMicrophone /> Speak
          </button>

          <label className="file-upload">
            <FaUpload /> Upload / Scan Photo
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleImageUpload}
            />
          </label>

          <button onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? "Light Mode" : "Dark Mode"}
          </button>
        </div>
      )}

      <h1>Summize</h1>
      <p>Your notes. Smarter. Faster.</p>

      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Type or paste your notes here..."
      ></textarea>

      <div className="controls">
        <button onClick={handleSummarize} disabled={isLoading}>
          <FaMagic /> {isLoading ? "Summarizing..." : "Summarize"}
        </button>

        <button onClick={handleSpeak} disabled={!summary}>
          <FaMicrophone /> Speak
        </button>

        <label className="file-upload">
          <FaUpload /> Upload / Scan Photo
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleImageUpload}
          />
        </label>
      </div>

      {isScanning && <p>Scanning image... ⏳</p>}

      {summary && (
        <div className="summary-box">
          <h2>Summary:</h2>
          <p>
            {summary.split("\n").map((line, i) => (
              <span key={i}>• {line}<br /></span>
            ))}
          </p>
        </div>
      )}

      {history.length > 0 && (
        <div className="summary-box">
          <h2>History:</h2>
          {history.map((item, i) => (
            <p key={i}>📝 {item.summary}</p>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;