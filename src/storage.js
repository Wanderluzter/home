// O app foi escrito para rodar dentro do Claude, onde existe window.storage.
// Fora dele, guardamos os dados no localStorage do próprio navegador de quem usa.
// Nada sai do aparelho: cada visitante tem a sua casa de exemplo.
if (!window.storage) {
  window.storage = {
    async get(key) {
      const value = localStorage.getItem(key);
      if (value === null) throw new Error("not found");
      return { key, value };
    },
    async set(key, value) {
      localStorage.setItem(key, value);
      return { key, value };
    },
    async delete(key) {
      localStorage.removeItem(key);
      return { key, deleted: true };
    },
  };
}
