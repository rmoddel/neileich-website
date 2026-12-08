import { Routes, Route, Navigate } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import RouteMeta from './components/RouteMeta'
import Home from './pages/Home'
import About from './pages/About'
import { Affiliate, Affiliates, Legacy, Stories } from './pages/MarketingPages'
import Gallery from './pages/Gallery'
import ManagePhotos from './pages/ManagePhotos'
import Contact from './pages/Contact'
import PrivacyPolicy from './pages/PrivacyPolicy'
import Terms from './pages/Terms'
import ParnasHayom from './pages/ParnasHayom'
import ProgramsPage from './pages/ProgramsPage'
import Donate from './pages/Donate'
import LakewoodCommonsAppeal from './pages/LakewoodCommonsAppeal'
import AroundTheCommons from './pages/AroundTheCommons'
import AroundTheCommonsLogin from './pages/AroundTheCommonsLogin'
import AtcZmanim from './pages/AtcZmanim'
import AtcSpreadsheet from './pages/AtcSpreadsheet.jsx'
import AtcPreviewFixture from './pages/AtcPreviewFixture.jsx'
import './App.css'

function App() {
  return (
    <div className="app">
      <RouteMeta />
      <a className="skip-to-content" href="#main-content">Skip to content</a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/affiliates" element={<Affiliates />} />
          <Route path="/affiliates/fleer" element={<Navigate to="/affiliates/flair" replace />} />
          <Route path="/affiliates/:slug" element={<Affiliate />} />
          <Route path="/communities" element={<Navigate to="/affiliates" replace />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/legacy" element={<Legacy />} />
          <Route path="/stories" element={<Stories />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/parnas-hayom" element={<ParnasHayom />} />
          <Route path="/programs" element={<ProgramsPage />} />
          <Route path="/donate" element={<Donate />} />
          <Route path="/give" element={<LakewoodCommonsAppeal />} />
          <Route path="/around-the-commons/login" element={<AroundTheCommonsLogin />} />
          <Route path="/around-the-commons" element={<AroundTheCommons />} />
          <Route path="/around-the-commons/photos" element={<ManagePhotos />} />
          <Route path="/around-the-commons/import" element={<AtcSpreadsheet />} />
          <Route path="/around-the-commons/zmanim" element={<AtcZmanim />} />
          {import.meta.env.DEV && <Route path="/__atc-print-preview" element={<AtcPreviewFixture />} />}
          <Route path="/atc" element={<Navigate to="/around-the-commons" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
