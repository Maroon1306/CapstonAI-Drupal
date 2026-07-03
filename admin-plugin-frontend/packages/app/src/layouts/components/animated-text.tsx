import React, { useState, useEffect } from "react";

const AnimatedText = ({ text = "Chargement...", duration = 2000 }) => {
  const [displayedText, setDisplayedText] = useState(duration === 0 ? text : "");

  useEffect(() => {
    if (duration === 0) {
      setDisplayedText(text);
      return () => {};
    }

    let index = 0;
    const intervalTime = duration / text.length;

    const interval = setInterval(() => {
      setDisplayedText(text.slice(0, index + 1));
      index++;

      if (index === text.length) {
        clearInterval(interval);
      }
    }, intervalTime);

    return () => clearInterval(interval);
  }, [text, duration]);

  return (
    <div style={{ fontSize: "24px", fontWeight: "bold", fontFamily: "monospace", textAlign: "center" }}>
      {displayedText}
    </div>
  );
};

export default AnimatedText;
