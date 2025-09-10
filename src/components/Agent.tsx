"use client";

import useAudioPlayer from "@/hooks/useAudioPlayer";
import useAudioRecorder from "@/hooks/useAudioRecorder";
import useRealTime from "@/hooks/useRealtime";
import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { ToolResult } from "@/types";
import { Button } from "./ui/button";
import { toast } from "sonner";


export type RealtimeAvatarProps = {
    voiceChoice?: string; 
    systemMessage?: string; 
    kbId?: string; 
}

export default function RealtimeAvatar({ voiceChoice, systemMessage, kbId }: RealtimeAvatarProps) {
  const [isRecording, setIsRecording] = useState(false);
  // Add AI state: 'listening' (waiting for user) or 'talking' (AI is responding)
  const [aiState, setAiState] = useState<"listening" | "talking">("listening");

  const { startSession, addUserAudio, inputAudioBufferClear } = useRealTime({
    onWebSocketOpen: () => console.log("WebSocket connection opened"),
    onWebSocketClose: () => console.log("WebSocket connection closed"),
    onWebSocketError: (event) => console.error("WebSocket error:", event),
    onReceivedError: (message) => {
      console.error("Error from server:", message);
      
      toast.error(`Error: ${message.message}`);
      setIsRecording(false);
    },
    onReceivedResponseAudioDelta: (message) => {
      isRecording && playAudio(message.delta);
      setAiState("talking"); // AI is responding
    },
    onReceivedInputAudioBufferSpeechStarted: () => {
      stopAudioPlayer();
      setAiState("listening"); // User is talking, AI is listening
    },
    onReceivedExtensionMiddleTierToolResponse: (message) => {
      // if (message.tool_name === "sumarize_conversation") {
      //     const toolResult = JSON.parse(message.tool_result);
      //     setConversationSummary(toolResult.conversation_summary);

      console.log("MESSAGE RECEIVED:", message);

      // const result: ToolResult = JSON.parse(message.tool_result);
    },
  });

  const {
    reset: resetAudioPlayer,
    play: playAudio,
    stop: stopAudioPlayer,
  } = useAudioPlayer();
  const { start: startAudioRecording, stop: stopAudioRecording } =
    useAudioRecorder({ onAudioRecorded: addUserAudio });

    const onToggleListening = async () => {
        if (!isRecording) {
            startSession({
                voiceChoice: voiceChoice || "alloy", 
                systemMessage: systemMessage || "Welcome!", 
                kbId: kbId || "0bDc5IFXd6LjQeVSo9SC", 
            });
            await startAudioRecording();
            resetAudioPlayer();

      setIsRecording(true);
    } else {
      await stopAudioRecording();
      stopAudioPlayer();
      inputAudioBufferClear();

      setIsRecording(false);
    }
  };

  return (
    <div className="realtime-avatar">
      <div className="flex flex-col items-center justify-end pb-8 pt-2 gap-8">
        <Button
          onClick={onToggleListening}
          className={`flex items-center justify-center gap-2 rounded-full border-none font-semibold shadow-none transition-colors duration-100 ${
            isRecording
              ? "bg-red-100/60 text-red-700 hover:bg-red-200/80"
              : "bg-neutral-100 text-neutral-900 hover:bg-neutral-200"
          }`}
          aria-label={isRecording ? "Stop Listening" : "Start Listening"}
        >
          {isRecording ? (
            <>
              <Pause className="h-5 w-5 fill-red-700" />
              Stop Conversation
            </>
          ) : (
            <>
              <Play className="h-5 w-5 fill-neutral-900" />
              Start Conversation
            </>
          )}
        </Button>
      </div>
    </div>
  );
}