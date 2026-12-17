import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import TicTacToe from './pages/TicTacToe';
import ConnectFour from './pages/ConnectFour';
import Chess from './pages/Chess';
import Judgement from './pages/Judgement';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/tic-tac-toe"
              element={
                <ProtectedRoute>
                  <TicTacToe />
                </ProtectedRoute>
              }
            />
            <Route
              path="/connect-four"
              element={
                <ProtectedRoute>
                  <ConnectFour />
                </ProtectedRoute>
              }
            />
            <Route
              path="/chess"
              element={
                <ProtectedRoute>
                  <Chess />
                </ProtectedRoute>
              }
            />
            <Route
              path="/judgement"
              element={
                <ProtectedRoute>
                  <Judgement />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </AuthProvider>
  );
}

export default App;
