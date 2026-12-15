import 'components/Definition/Definition.css';
import { PRONUNCIATION } from 'lib/entries';

const About = () => {
  return (
    <div className="definition">
      <h1>lexis</h1>
      <p>
        <i>noun</i> | /{PRONUNCIATION}/
      </p>
      <br />
      <p className="text">
        1. all the words of a language<br />
        2. your personal dictionary of days
      </p>
      <br />
      <p className="text">
        <i>One word a day. A lexis of your own.</i>
      </p>
    </div >
  );
};

export default About;
