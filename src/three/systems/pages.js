export function createPages() {
  const state = { progress: 0 };
  function onPage(e) { state.progress = e.detail.progress; }
  window.addEventListener('book:page', onPage);
  return { state, dispose: () => window.removeEventListener('book:page', onPage) };
}
