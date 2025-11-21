import React, { useRef, useState } from "react";

const STTButton: React.FC = () => {
    const [transcript, setTranscript] = useState("");
    const [listening, setListening] = useState(false);
    const recognitionRef = useRef<any>(null);

    const startListening = () => {
        if (listening) return;

        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Speech recognition not supported in this browser.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;

        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "fr-FR"; // or "en-US" depending on your choice

        let finalTranscript = "";

        recognition.onresult = (event: any) => {
            let interimTranscript = "";
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const text = event.results[i][0].transcript;
                if (event.results[i].isFinal) finalTranscript += text + " ";
                else interimTranscript += text;
            }
            setTranscript(finalTranscript + interimTranscript);
        };

        recognition.onerror = (e: any) => console.error("Recognition error:", e);

        recognition.start();
        setListening(true);
    };

    const stopListening = () => {
        recognitionRef.current?.stop();
        setListening(false);
    };

    return (
        <div>
            <button onClick={listening ? stopListening : startListening}>
                {listening ? "Stop Listening" : "Start Speaking"}
            </button>
            <div style={{ marginTop: 10, minHeight: 50, border: "1px solid #ccc", padding: 5 }}>
                {transcript || "Nothing yet..."}
            </div>
        </div>
    );
};

export default STTButton;
