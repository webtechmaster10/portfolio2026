const isField = (el) => el?.closest?.('input, textarea, [contenteditable="true"]');

export function preventCopying() {
  const onKey = (e) => {
    if ((e.ctrlKey || e.metaKey) && ['a', 'c', 'x'].includes(e.key.toLowerCase()) && !isField(e.target)) {
      e.preventDefault();
    }
  };
  const block = (e) => { if (!isField(e.target)) e.preventDefault(); };

  window.addEventListener('keydown', onKey);
  document.addEventListener('copy', block);
  document.addEventListener('cut', block);
  document.addEventListener('selectstart', block);
  document.addEventListener('dragstart', block);
}
