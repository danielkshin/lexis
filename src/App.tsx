import 'App.css';
import { NavLink, Route, Routes } from 'react-router';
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
      <NavLink to="/" data-text="define">
        define
      </NavLink>{' '}
      ·{' '}
      <NavLink to="/archive" data-text="archive">
        archive
      </NavLink>{' '}
      ·{' '}
      <NavLink to="/about" data-text="about">
        about
      </NavLink>
    </div>
  </div>
);

export default App;
