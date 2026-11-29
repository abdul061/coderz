import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import CoursesPage from "./pages/CoursesPage";
import CourseDetailsPage from "./pages/CourseDetailsPage";
import About from "./pages/About.js";
import Footer from "./components/Footer";
import FooterLinks from "./components/FooterLinks";
import { Fragment } from "react";
import ContactPage from "./pages/ContactPage";
import Internship from "./pages/Intern";
import StudentDetails from "./pages/StudentDetails";
import ScrollToTop from "./components/ScrollToTop";
import CategoryCourses from "./components/CategoryCourses";
import WhatsAppFloat from "./components/WhatsAppFloat.jsx";
import VerifyCertificate from "./pages/VerifyCertificate";

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

function AppRoutes() {
  const location = useLocation();
  const isVerificationPage = location.pathname === "/verify";

  return (
    <Fragment>
      {!isVerificationPage && <Navbar />}
      {!isVerificationPage && <WhatsAppFloat />}
      <ScrollToTop />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/:category/:id" element={<CourseDetailsPage />} />
        <Route path="/courses/:category" element={<CategoryCourses />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/internship" element={<Internship />} />
        <Route path="/internship/:id" element={<StudentDetails />} />
        <Route path="/verify" element={<VerifyCertificate showHeader />} />
        <Route path="/verify-certificate" element={<LegacyVerificationRoute />} />
      </Routes>

      {!isVerificationPage && location.pathname !== "/contact" && <Footer />}
      {!isVerificationPage && <FooterLinks />}
    </Fragment>
  );
}

function LegacyVerificationRoute() {
  const location = useLocation();
  return <Navigate replace to={`/verify${location.search}`} />;
}

export default App;
