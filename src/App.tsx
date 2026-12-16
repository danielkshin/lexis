import 'App.css';
import { useState } from 'react';
import { About, Archive, Define } from 'pages';

type Page = 'define' | 'archive' | 'about';

const App = () => {
  const [page, setPage] = useState<Page>('define');
  const go = (to: Page) => (e: React.MouseEvent) => {
    e.preventDefault();
    setPage(to);
  };

  return (
    <div className="app">
      {page === 'define' && <Define />}
      {page === 'archive' && <Archive />}
      {page === 'about' && <About />}
      <div className="nav">
        <a href="#" onClick={go('define')}>
          define
        </a>{' '}
        ·{' '}
        <a href="#" onClick={go('archive')}>
          archive
        </a>{' '}
        ·{' '}
        <a href="#" onClick={go('about')}>
          about
        </a>
      </div>
    </div>
  );
};

export default App;
