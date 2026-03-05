import React, { useState, useRef, useEffect } from "react";
import { QRCodeCanvas } from "qrcode.react";
import "./App.css";

function App() {
  const [inputType, setInputType] = useState("text");
  const [text, setText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [qrData, setQrData] = useState("");
  const qrRef = useRef();

  // additional settings
  const [size, setSize] = useState(256);
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [includeMargin, setIncludeMargin] = useState(true);
  const [history, setHistory] = useState([]);

  // load history from localStorage once on mount
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("qrHistory") || "[]");
    setHistory(stored);
  }, []);

  // persist history whenever it changes
  useEffect(() => {
    localStorage.setItem("qrHistory", JSON.stringify(history));
  }, [history]);

  const getCurrentInput = () => {
    switch (inputType) {
      case "text":
        return text;
      case "image":
        return imageUrl;
      case "video":
        return videoUrl;
      default:
        return "";
    }
  };

  const generateQR = () => {
    const data = getCurrentInput();
    if (data.trim()) {
      setQrData(data);
      // add to history, dedupe and keep at most 10
      setHistory(prev => [data, ...prev.filter(i => i !== data)].slice(0, 10));
    }
  };

  const downloadQR = () => {
    const canvas = qrRef.current.querySelector("canvas");
    const image = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = image;
    link.download = `qr-code-${inputType}.png`;
    link.click();
  };

  const copyQR = () => {
    const canvas = qrRef.current.querySelector("canvas");
    if (canvas && navigator.clipboard && window.ClipboardItem) {
      canvas.toBlob(blob => {
        const item = new ClipboardItem({ "image/png": blob });
        navigator.clipboard.write([item]).catch(err => {
          console.error("copy failed", err);
        });
      });
    }
  };

  const clearAll = () => {
    setText("");
    setImageUrl("");
    setVideoUrl("");
    setQrData("");
  };

  return (
    <div className="app">
      <header className="header">
        <h1>QR Code Generator</h1>
        <p>Create QR codes for text, URLs, images, and videos</p>
      </header>

      <div className="container">
        <div className="input-section">
          <div className="input-type-selector">
            <button
              className={inputType === "text" ? "active" : ""}
              onClick={() => setInputType("text")}
            >
              Text/URL
            </button>
            <button
              className={inputType === "image" ? "active" : ""}
              onClick={() => setInputType("image")}
            >
              Image URL
            </button>
            <button
              className={inputType === "video" ? "active" : ""}
              onClick={() => setInputType("video")}
            >
              Video URL
            </button>
          </div>

          {inputType === "text" && (
            <input
              type="text"
              placeholder="Enter text or URL"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          )}

          {inputType === "image" && (
            <input
              type="url"
              placeholder="Enter image URL (e.g., https://example.com/image.jpg)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          )}

          {inputType === "video" && (
            <input
              type="url"
              placeholder="Enter video URL (e.g., https://example.com/video.mp4)"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
            />
          )}

          <button className="generate-btn" onClick={generateQR} disabled={!getCurrentInput().trim()}>
            Generate QR Code
          </button>
          <button className="clear-btn" onClick={clearAll}>
            Clear All
          </button>
        </div>

        <div className="customization-section">
          <h3>Customization</h3>
          <div className="options">
            <label>
              Size (px):
              <input
                type="number"
                min="100"
                max="1000"
                value={size}
                onChange={(e) => setSize(+e.target.value)}
              />
            </label>
            <label>
              Foreground Color:
              <input
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
              />
            </label>
            <label>
              Background Color:
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
              />
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={includeMargin}
                onChange={(e) => setIncludeMargin(e.target.checked)}
              />
              Include Margin
            </label>
          </div>
        </div>

        {qrData && (
          <div className="qr-section">
            <h3>Your QR Code</h3>
            <div ref={qrRef} className="qr-output">
              <QRCodeCanvas
                value={qrData}
                size={size}
                fgColor={fgColor}
                bgColor={bgColor}
                includeMargin={includeMargin}
              />
            </div>
            <div className="qr-actions">
              <button onClick={downloadQR}>Download PNG</button>
              <button onClick={copyQR}>Copy to Clipboard</button>
            </div>
            <div className="qr-info">
              <p><strong>Type:</strong> {inputType.charAt(0).toUpperCase() + inputType.slice(1)}</p>
              <p><strong>Data:</strong> {qrData}</p>
            </div>
          </div>
        )}

        {history.length > 0 && (
          <div className="history">
            <h3>Recent Generations</h3>
            <ul>
              {history.map((item, idx) => (
                <li key={idx}>
                  <button
                    onClick={() => {
                      setQrData(item);
                      // Try to set the appropriate input based on the item
                      if (item.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i)) {
                        setInputType("image");
                        setImageUrl(item);
                      } else if (item.match(/\.(mp4|avi|mov|wmv|flv|webm)$/i)) {
                        setInputType("video");
                        setVideoUrl(item);
                      } else {
                        setInputType("text");
                        setText(item);
                      }
                    }}
                  >
                    {item.length > 50 ? item.substring(0, 50) + "..." : item}
                  </button>
                </li>
              ))}
            </ul>
            <button className="clear-history" onClick={() => setHistory([])}>
              Clear History
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;