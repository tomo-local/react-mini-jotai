import { atom, useAtom } from "./mini-jotai";

// 1. atomの定義（モジュールのトップレベルに置く）
const countAtom = atom(0);
const textAtom = atom("Hello");

const Counter = () => {
  // 2. countAtomだけを購読 → textが変わっても再レンダリングされない
  const [count, setCount] = useAtom(countAtom);

  return (
    <div>
      <p>Count: {count}</p>
      {/* 3. setterは useState と同じインターフェース */}
      <button onClick={() => setCount((prev) => prev + 1)}>Increment</button>
      <button onClick={() => setCount((prev) => prev - 1)}>Decrement</button>
    </div>
  );
};

const TextInput = () => {
  // textAtomだけを購読 → countが変わっても再レンダリングされない
  const [text, setText] = useAtom(textAtom);

  return (
    <div>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <p>Text: {text}</p>
    </div>
  );
};

export default function App() {
  return (
    <div>
      <h1>mini-jotai demo</h1>
      <Counter />
      <TextInput />
    </div>
  );
}
