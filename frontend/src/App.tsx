import ChatWidget from "./components/ChatWidget";

function App() {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-2xl font-bold mb-4">E-Shop Demo</h1>
      <p>Chat with our AI support agent (bottom-right widget).</p>
      <ChatWidget />
    </div>
  );
}

export default App;
