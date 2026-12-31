import { Route, Routes } from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { RankingPage } from "./pages/RankingPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/ranking" element={<RankingPage />} />
      <Route path="*" element={<HomePage />} />
    </Routes>
  );
}
