import { useCallback, useEffect, useState } from 'react';
import ThreeBackground from './components/ThreeBackground';
import Intro from './components/Intro';
import Book from './components/Book';
import DeskPanel from './components/DeskPanel';
import Cursor from './components/Cursor';

export default function App() {
  const [open, setOpen] = useState(() => window.location.hash.length > 1);

  const [panel, setPanel] = useState(null); // 'hobbies' | 'setup' | null

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onPanel = (e) => setPanel(e.detail.name);
    window.addEventListener('desk:open', onOpen);
    window.addEventListener('desk:panel', onPanel);
    return () => {
      window.removeEventListener('desk:open', onOpen);
      window.removeEventListener('desk:panel', onPanel);
    };
  }, []);

  const closePanel = useCallback(() => {
    setPanel(null);
    window.dispatchEvent(new CustomEvent('desk:panel-close'));
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    history.replaceState(null, '', window.location.pathname);
    window.dispatchEvent(new CustomEvent('desk:close'));
  }, []);

  return (
    <>
      <ThreeBackground />
      <main>
        <Intro hidden={open || Boolean(panel)} />
        <DeskPanel name={panel} onClose={closePanel} />
        <div className={`book-layer${open ? ' is-open' : ''}`} inert={!open} aria-hidden={!open}>
          <Book open={open} onClose={close} />
        </div>
      </main>
      <Cursor />
    </>
  );
}
