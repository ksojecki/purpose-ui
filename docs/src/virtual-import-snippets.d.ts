declare module 'virtual:import-snippets' {
  const snippets: Record<string, { html: string; source: string }>;
  export default snippets;
}
