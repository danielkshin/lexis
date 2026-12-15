import 'App.css';
import { useState } from 'react';
import { About, Definition } from 'components';

type Page = 'define' | 'about';

const App = () => {
  const [page, setPage] = useState<Page>('define');

  const go = (to: Page) => (e: React.MouseEvent) => {
    e.preventDefault();
    setPage(to);
  };

  return (
    <div className="app">
      {page === 'about' ? <About /> : <Definition />}
      <div className="nav">
        <a href="#" onClick={go('define')}>
          define
        </a>{' '}
        · <a>archive</a> ·{' '}
        <a href="#" onClick={go('about')}>
          about
        </a>
      </div>
    </div>
  );
};

export default App;
