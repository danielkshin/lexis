import 'App.css';
import { Definition } from 'components';

const App = () => {
  return (
    <div className="app">
      <Definition />
      <div className="nav">
        <a>define</a> · <a>archive</a> · <a>about</a>
      </div>
    </div>
  );
};

export default App;
