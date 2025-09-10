import RealtimeAvatar from "@/components/Agent";

export default function Home() {
  const systemMessage = "You are a helpful assistant.";
  const voiceChoice = "alloy"; // Example voice choice
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <RealtimeAvatar systemMessage={systemMessage} voiceChoice={voiceChoice} />
    </div>
  );
}
