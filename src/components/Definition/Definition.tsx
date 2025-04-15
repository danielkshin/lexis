import './Definition.css';

const Definition = () => {
  return (
    <div className="definition">
      {/* <h1>lexis</h1> */}
      <input placeholder="today's word?"></input>
      {/* <p>
        <i>noun</i> | /ˈlɛk.sɪs/
      </p> */}
      <p>
        <select>
          <option value="noun">noun</option>
          <option value="verb">verb</option>
          <option value="adjective">adjective</option>
          <option value="adverb">adverb</option>
        </select>
        | /ˈlɛk.sɪs/
      </p>
      <br />
      {/* <p>
        The set of all words and phrases in a language; any unified subset of
        words from a particular language.
      </p> */}
      <textarea placeholder="Define ...."></textarea>
      <br />
      <p className="date">March 29, 2025</p>
    </div>
  );
};

export default Definition;
