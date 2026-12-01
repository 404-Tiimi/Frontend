import { Routes, Route } from 'react-router-dom'
import './App.css'
import InquiryView from './Components/InquiryView'
import ReportView from './Components/ReportView'

// Top-level routes of the application
function App() {
  return (
    <Routes>
      {/* Answer form for a single inquiry, e.g. /inquiry/3 */}
      <Route path="/inquiry/:id" element={<InquiryView />} />
      {/* Report of all submitted answers for a single inquiry, e.g. /report/3 */}
      <Route path="/report/:id" element={<ReportView />} />
    </Routes>
  )
}

export default App
