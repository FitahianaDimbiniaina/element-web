import React, { useEffect, useRef, useState } from "react";
import AccessibleButton from "../elements/AccessibleButton";

const MIC_SVG = "https://www.svgrepo.com/show/438679/microphone.svg";

interface ISpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    start(): void;
    stop(): void;
    onresult: (event: any) => void;
    onerror?: (e: any) => void;
}

const STTModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [transcript, setTranscript] = useState<string>("Listening...");

    const recognitionRef = useRef<ISpeechRecognition | null>(null);
    const audioCtxRef = useRef<AudioContext | null>(null);
    const animationIdRef = useRef<number | null>(null);

    const stopRecognition = () => {
        recognitionRef.current?.stop();
        audioCtxRef.current?.close();
        if (animationIdRef.current) cancelAnimationFrame(animationIdRef.current);
    };

    useEffect(() => {
        let analyser: AnalyserNode;
        let dataArray: Uint8Array;
        let source: MediaStreamAudioSourceNode;

        const startMic = async () => {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const audioCtx = new AudioContext();
            audioCtxRef.current = audioCtx;

            source = audioCtx.createMediaStreamSource(stream);
            analyser = audioCtx.createAnalyser();
            source.connect(analyser);
            analyser.fftSize = 256;
            dataArray = new Uint8Array(analyser.frequencyBinCount);

            const drawWaveform = () => {
                animationIdRef.current = requestAnimationFrame(drawWaveform);
                analyser.getByteTimeDomainData(dataArray);

                const canvas = canvasRef.current;
                if (!canvas) return;
                const ctx = canvas.getContext("2d");
                if (!ctx) return;

                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.beginPath();

                const sliceWidth = canvas.width / dataArray.length;
                let x = 0;
                for (let i = 0; i < dataArray.length; i++) {
                    const v = dataArray[i] / 128.0;
                    const y = (v * canvas.height) / 2;
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                    x += sliceWidth;
                }

                ctx.strokeStyle = "#007bff";
                ctx.lineWidth = 2;
                ctx.stroke();
            };

            drawWaveform();
        };

        startMic().catch(console.error);

        const SpeechRecognitionConstructor =
            (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognitionConstructor) {
            setTranscript("Speech recognition not supported.");
            return;
        }

        const recognition: ISpeechRecognition = new SpeechRecognitionConstructor();
        recognitionRef.current = recognition;

        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onresult = (event: any) => {
            let finalTranscript = "";
            let interimTranscript = "";
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const text = event.results[i][0].transcript;
                if (event.results[i].isFinal) finalTranscript += text + " ";
                else interimTranscript += text;
            }
            setTranscript(finalTranscript + interimTranscript);
        };

        recognition.onerror = (e) => console.error(e);
        recognition.start();

        // Important: cleanup when modal unmounts
        return () => stopRecognition();
    }, []);

    const handleClose = () => {
        stopRecognition();
        onClose(); // this tells Modal.createDialog to close the modal
    };

    return (
        <div
            style={{
                width: 400,
                height: 400,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                background: "#f9f9f9",
                borderRadius: 12,
                color: "#222",
                padding: 20,
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            }}
        >
            <canvas
                ref={canvasRef}
                width={200}
                height={200}
                style={{ position: "absolute", top: 100 }}
            />
            <img src={MIC_SVG} alt="Mic" style={{ width: 80, height: 80, zIndex: 2 }} />
            <div
                style={{
                    marginTop: 250,
                    width: "100%",
                    minHeight: 60,
                    textAlign: "center",
                    wordBreak: "break-word",
                    color: "#222",
                }}
            >
                {transcript || "Listening..."}
            </div>
            <AccessibleButton
                onClick={handleClose}
                style={{
                    marginTop: 20,
                    background: "#007bff",
                    color: "white",
                    borderRadius: 6,
                    padding: "6px 12px",
                }}
            >
                Close
            </AccessibleButton>
        </div>
    );
};

export default STTModal;
