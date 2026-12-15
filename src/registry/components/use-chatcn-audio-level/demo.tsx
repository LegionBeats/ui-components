import { useEffect, useRef, useState } from "react";
import { AudioLines, Mic, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChatcnAudioLevel } from "./use-chatcn-audio-level";

export default function AudioLevelDemo() {
  const [source, setSource] = useState<MediaStream | null>(null);
  const [mode, setMode] = useState<"idle" | "test" | "mic">("idle");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const cleanup = useRef<(() => void) | null>(null);
  const generation = useRef(0);
  const { level, bands, active, error } = useChatcnAudioLevel(source, { bands: 24 });

  useEffect(() => () => {
    generation.current += 1;
    cleanup.current?.();
  }, []);

  function stop() {
    generation.current += 1;
    cleanup.current?.();
    cleanup.current = null;
    setSource(null);
    setMode("idle");
    setPending(false);
  }

  async function start(kind: "test" | "mic") {
    stop();
    setMessage("");
    setPending(true);
    const request = generation.current;
    try {
      if (kind === "mic") {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("Microphone access is unavailable in this browser.");
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (request !== generation.current) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        cleanup.current = () => stream.getTracks().forEach((track) => track.stop());
        setSource(stream);
      } else {
        const context = new AudioContext();
        cleanup.current = () => { void context.close(); };
        await context.resume();
        if (request !== generation.current) return;
        const destination = context.createMediaStreamDestination();
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = "sawtooth";
        oscillator.connect(gain);
        gain.connect(destination);
        for (let i = 0; i < 120; i++) {
          const time = context.currentTime + i * 0.25;
          oscillator.frequency.setValueAtTime(160 + (i % 12) * 90, time);
          gain.gain.setValueAtTime(i % 4 === 0 ? 0.002 : 0.04 + (i % 3) * 0.045, time);
        }
        oscillator.start();
        const timer = window.setTimeout(stop, 30000);
        cleanup.current = () => {
          window.clearTimeout(timer);
          oscillator.stop();
          destination.stream.getTracks().forEach((track) => track.stop());
          void context.close();
        };
        setSource(destination.stream);
      }
      setMode(kind);
    } catch (err) {
      if (request === generation.current) {
        stop();
        setMessage(err instanceof Error ? err.message : "Audio could not be started.");
      }
    } finally {
      if (request === generation.current) setPending(false);
    }
  }

  return (
    <div className="flex min-h-80 w-full items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Audio Level</span>
          <span className="text-muted-foreground" role="status">{active ? mode === "mic" ? "Microphone live" : "Test signal" : "Idle"}</span>
        </div>
        <div className="flex h-32 items-end gap-1.5" aria-label="Frequency bands">
          {Array.from({ length: 24 }, (_, i) => (
            <div key={i} className="h-full flex-1 origin-bottom rounded-sm bg-chart-2 transition-transform duration-75 motion-reduce:transition-none" style={{ transform: `scaleY(${Math.max(0.035, bands[i] ?? 0)})` }} />
          ))}
        </div>
        <div className="flex items-center gap-3">
          <div role="meter" aria-label="Audio level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level * 100)} className="h-2 flex-1 overflow-hidden rounded-sm bg-muted">
            <div className="h-full w-full origin-left bg-chart-1 transition-transform duration-75 motion-reduce:transition-none" style={{ transform: `scaleX(${level})` }} />
          </div>
          <span className="w-12 text-right font-mono text-sm tabular-nums">{Math.round(level * 100)}%</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void start("test")} disabled={pending || mode === "test"}><AudioLines />Test signal</Button>
          <Button variant="outline" onClick={() => void start("mic")} disabled={pending || mode === "mic"}><Mic />Use microphone</Button>
          <Button variant="ghost" size="icon" onClick={stop} disabled={mode === "idle" && !pending} aria-label="Stop audio" title="Stop audio"><Square /></Button>
        </div>
        {(message || error) && <p role="alert" className="text-sm text-destructive">{message || error?.message}</p>}
      </div>
    </div>
  );
}