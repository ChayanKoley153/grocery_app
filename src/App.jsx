import { Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Navbar from "./components/navbar/Navbar";
import Cart from "./pages/Cart";
import HomePage from "./pages/HomePage";
import Footer from "./components/footer/Footer";


export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        richColors
        closeButton
        expand={false}
      />
      <Navbar/>
      <main className="page-container">
        <Routes>
          <Route path="/" element={<HomePage/>} />
          <Route path="/cart" element={<Cart/>} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}