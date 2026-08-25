import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';
import Home from './pages/Home';
import Scanner from './pages/Scanner';
import Encyclopedia from './pages/Encyclopedia';
import VetLocator from './pages/VetLocator';
import Auth from './pages/Auth';
import MyDogs from './pages/MyDogs';
import Recommendation from './pages/Recommendation';
import ChatHistory from './pages/ChatHistory';
import Nutrition from './pages/Nutrition';

function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/scanner" element={<Scanner />} />
          <Route path="/encyclopedia" element={<Encyclopedia />} />
          <Route path="/vet" element={<VetLocator />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/my-dogs" element={<MyDogs />} />
          <Route path="/recommendation" element={<Recommendation />} />
          <Route path="/chat-history" element={<ChatHistory />} />
          <Route path="/nutrition" element={<Nutrition />} />
        </Routes>
      </main>
      <Chatbot />
    </>
  )
}

export default App;
