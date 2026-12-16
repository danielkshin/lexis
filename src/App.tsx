import 'App.css';
import { Link, Route, Routes } from 'react-router';
import { About, Archive, Define } from 'pages';

const App = () => (
  <div className="app">
    <Routes>
      <Route path="/" element={<Define />} />
      <Route path="/archive" element={<Archive />} />
      <Route path="/about" element={<About />} />
      <Route path="*" element={<Define />} />
    </Routes>
    <div className="nav">
      <Link to="/">define</Link> · <Link to="/archive">archive</Link> ·{' '}
      <Link to="/about">about</Link>
    </div>
  </div>
);

export default App;
