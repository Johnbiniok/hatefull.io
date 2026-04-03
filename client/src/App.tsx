import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import PostPage from "./pages/PostPage";
import HubsPage from "./pages/HubsPage";
import HubPage from "./pages/HubPage";
import ProfilePage from "./pages/ProfilePage";
import MostHatedPage from "./pages/MostHatedPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/post/:id" element={<PostPage />} />
        <Route path="/hubs" element={<HubsPage />} />
        <Route path="/h/:slug" element={<HubPage />} />
        <Route path="/u/:username" element={<ProfilePage />} />
        <Route path="/most-hated" element={<MostHatedPage />} />
      </Route>
    </Routes>
  );
}
